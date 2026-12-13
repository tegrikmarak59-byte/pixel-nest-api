import jwt, { decode } from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from '../utils/ApiResponse.js';
import { AsyncHandler } from "../utils/AsyncHandler.js";
import { uploadCloudinary, deleteCloudinary } from "../utils/cloudinary.js";
import { Image } from "../models/image.models.js";
import { Like } from "../models/like.models.js";
import { Comment } from "../models/comment.models.js";


const options = {
    httpOnly: true,
    secure: true
};

const register = async (req, res) => {
    const { userName, fullName, email, password } = req.body;
    if([userName, fullName, email, password].some((field) => {
        return field === "";
    })) {
        throw new ApiError(400, "All fileds are required");
    }

    const existedUser = await User.findOne({
        $or: [{ userName }, { email }]
    });

    if(existedUser) {
        throw new ApiError(409, "User with email or username already existed");
    }
    const avatarLocalPath = req.file?.path;
    const avatar = await uploadCloudinary(avatarLocalPath);
    
    const newUser = await User.create({
        userName: userName,
        fullName: fullName,
        email: email,
        avatar: avatar?.secure_url,
        password: password
    });

    const createdUser = await User.findById(newUser._id).select(
        "-password -refreshToken"
    );
    
    if(!createdUser) {
        return res.status(500).json({
            message: "Someting went wrong while registering the user"
        });
    }
    res.status(201).json(
        new ApiResponse(201, createdUser, "Registration Successful")
    );
    
}


const loginUser = AsyncHandler(async(req, res) => {

    const { email, password } = req.body;
    if(!email || !password) {
        throw new ApiError(400, "email or password is missing");
    }
    const user = await User.findOne({ email: email });

    if(!user) {
        throw new ApiError(404, "User does not exist");
    }
    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if(!isPasswordCorrect) {
        throw new ApiError(400, "Incorrect Password");
    }

    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    
    return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user: user,
                refreshToken,
                accessToken
            },
            "Login succesful"
        )
    );
});



const logoutUser = AsyncHandler(async(req, res) => {
    const id = req.user._id;

    await User.findByIdAndUpdate(
        id, 
        {
            $set: {
                refreshToken: undefined
            }
        },
        {
            returnDocument: "after", 
            runValidators: false
        }
    );

    return res
    .status(200)
    .cookie("accessToken", req.user.accessToken, options)
    .cookie("refreshToken", req.user.refreshToken, options)
    .json(
        new ApiResponse(200, "Logout Succesful")
    );
});

const updateTokens = AsyncHandler(async(req, res) => {

    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken;

    if(!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);


    const user = await User.findById(decodedToken?._id);

     if(!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if(incomingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const newRefreshToken = user.generateRefreshToken();
    const newAccessToken = user.generateAccessToken();

    user.refreshToken = newRefreshToken;
    await user.save({validateBeforeSave: false});


    return res
    .status(200)
    .cookie("refreshToken", newRefreshToken, options)
    .cookie("accessToken", newAccessToken, options)
    .json(
        new ApiResponse(
            200, 
            {
                accessToken: newAccessToken, 
                refreshToken: newRefreshToken
            },
            "New Tokens Generated"
        )
    );

});



const updatePassword = AsyncHandler(async(req, res) => {

    const { oldPassword, newPassword } = req.body;

    if(!oldPassword || !newPassword) {
        throw new ApiError(400, "old password and new password are requird");
    }

    const user = await User.findById(req.user?._id);

    if(!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if(!user.isPasswordCorrect(oldPassword)) {
        throw new ApiError(400, "Invalid Old Password");
    }

    user.password = newPassword;
    await user.save({validateBeforeSave: false});
    return res
    .status(200)
    .json(
        new ApiResponse(200, {}, "Password Updated Successfully")
    );

});

const updateUserNameAndFullName = AsyncHandler(async(req, res) => {
    const userId = req.user._id;
    const { userName, fullName } = req.body;
    if(!userId) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if(!userName || !fullName) {
        throw new ApiError(400, "new User Name and full Name are missing");
    }

    const user = await User.findByIdAndUpdate(
        userId,
        {
            $set: {
                userName: userName,
                fullName: fullName
            },
            
        },
        {new: true}
    ).select("-password");
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            user,
            "Update successful"
        )
    );
});

const updateAvatar = AsyncHandler(async(req, res) => {
    const newAavtarLocalPath = req.file?.path;

    if(!newAavtarLocalPath) {
        throw new ApiError(400, "No avatar file detected");
    }

    const newAvatar = await uploadCloudinary(newAavtarLocalPath);

    if(!newAvatar?.secure_url) {
        throw new ApiError(400, "Error while uploading Avatar");
    }

    const user = await User.findByIdAndUpdate(
        req.user?._id,
        {
            $set: {
                avatar: newAvatar.secure_url
            }
        },
        { new: true }
    ).select("-password");

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            user,
            "Update successful"
        )
    );
});


const uploadImage = AsyncHandler(async(req, res) => {

    const localImagePath = req.file?.path;
    const { title, description, tags } = req.body;

    if(!title || !description || !tags) {
        throw new ApiError(400, "title, description or tags are missing");
    }

    if(!localImagePath) {
        throw new ApiError(400, "image file not found");
    }

    const user = await User.findById(req.user?._id);

    if(!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const uploadedimage = await uploadCloudinary(localImagePath);

    if(!uploadedimage) {
        throw new ApiError(400, "Upload Failed");
    }

    let image;

    try {
        image = await Image.create({
            owner: user._id,
            title: title,
            imageUrl: uploadedimage?.secure_url,
            description: description,
            tags: tags
        });
    } catch (error) {
        await deleteCloudinary(uploadedimage?.secure_url);
        throw error;
    }

    if(!image) {
        throw new ApiError(400, "Upload Failed");
    }

    return res
    .status(201)
    .json(
        new ApiResponse(
            201,
            image,
            "image uploaded successfully"
        )
    );

});


const deleteImage = AsyncHandler(async(req, res) => {

    const user = await User.findById(req.user?._id);
    if(!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const imageUrl = req.query?.imgUrl?.trim();
    if(!imageUrl) {
        throw new ApiError(400, "Image url not found");
    }

    const image = await Image.findOne({ imageUrl: imageUrl });
    
    if(!image) {
        throw new ApiError(404, "Image not found");
    }

    if(!image.owner.equals(user._id)) {
        throw new ApiError(403, "You are not allowed to delete this image");
    }

    try {

        await Like.deleteMany({ post: image?._id});
        await Comment.deleteMany({ image: image?._id});
        await Image.deleteOne({ _id: image?._id});
        
        await deleteCloudinary(imageUrl);

    } catch(error) {

        throw new ApiError(500, error.message || "Some error occured while deleting image")
    }

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {},
            "Image deleted successfully"
        )
    );

});


const getUserProfileDetails = AsyncHandler(async(req, res) => {
    const { userName } = req.params;

    if(!userName?.trim()) {
        throw new ApiError(400, "Username is Missing");
    }

    const profile = await User.aggregate([
        {
            $match: { userName: userName?.toLowerCase() }
        },
        {
            $lookup: {
                from: 'follows',
                localField: '_id',
                foreignField: 'follower',
                as: 'following'
            }
        },
        {
            $lookup: {
                from: 'follows',
                localField: '_id',
                foreignField: 'following',
                as: 'followers'
            }
        }, 
        {
            $addFields: {
                followersCount: {
                    $size: '$followers'
                },

                followingCount: {
                    $size: '$following'
                },

                isFollowing: {
                    $cond: {
                        if: {$in: [req.user?._id, '$following.following']},
                        then: true,
                        else: false
                    }
                }
            }
        },

        {
            $project: {
                fullName: 1,
                userName: 1,
                avatar: 1,
                followersCount: 1,
                followingCount: 1,
                isFollowing: 1
            }
        }

    ]);

    if(!profile?.length) {
        throw new ApiError(400, 'profile does not exist');
    }

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            profile[0],
            'User profile fetched successfully'
        )
    );

});





export { 
    register, 
    loginUser, 
    logoutUser, 
    updateTokens, 
    updatePassword, 
    updateUserNameAndFullName, 
    updateAvatar,
    deleteImage,
    uploadImage
};