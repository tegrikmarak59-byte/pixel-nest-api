import jwt, { decode } from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from '../utils/ApiResponse.js';
import { AsyncHandler } from "../utils/AsyncHandler.js";
import { uploadCloudinary, deleteCloudinary } from "../utils/cloudinary.js";
import { Image } from "../models/image.models.js";
import { Like } from "../models/like.models.js";
import { Comment } from "../models/comment.models.js";
import { Follow } from "../models/follow.models.js";
import { Category } from "../models/category.models.js";
import mongoose from "mongoose";


const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
};

const register = async (req, res) => {
    const { userName, fullName, email, password } = req.body;
    if ([userName, fullName, email, password].some((field) => {
        return field === "";
    })) {
        throw new ApiError(400, "All fileds are required");
    }

    const existedUser = await User.findOne({
        $or: [{ userName }, { email }]
    });

    if (existedUser) {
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

    if (!createdUser) {
        return res.status(500).json({
            message: "Someting went wrong while registering the user"
        });
    }
    res.status(201).json(
        new ApiResponse(201, createdUser, "Registration Successful")
    );

}


const loginUser = AsyncHandler(async (req, res) => {

    const { email, password } = req.body;
    if (!email || !password) {
        throw new ApiError(400, "email or password is missing");
    }
    const user = await User.findOne({ email: email });

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }
    const isPasswordCorrect = await user.isPasswordCorrect(password);

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Incorrect Password");
    }

    const accessToken = await user.generateAccessToken();
    const refreshToken = await user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    const { password: _, ...userWithoutPassword } = user.toObject();
    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: userWithoutPassword,
                    refreshToken,
                    accessToken
                },
                "Login succesful"
            )
        );
});



const logoutUser = AsyncHandler(async (req, res) => {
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

const updateTokens = AsyncHandler(async (req, res) => {

    const incomingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const decodedToken = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN_SECRET);


    const user = await User.findById(decodedToken?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (incomingRefreshToken !== user.refreshToken) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const newRefreshToken = await user.generateRefreshToken();
    const newAccessToken = await user.generateAccessToken();

    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    const { password: _, ...userWithoutPassword } = user.toObject();
    return res
        .status(200)
        .cookie("refreshToken", newRefreshToken, options)
        .cookie("accessToken", newAccessToken, options)
        .json(
            new ApiResponse(
                200,
                {
                    user: userWithoutPassword,
                    accessToken: newAccessToken,
                    refreshToken: newRefreshToken
                },
                "New Tokens Generated"
            )
        );

});



const updatePassword = AsyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
        throw new ApiError(400, "old password and new password are requird");
    }

    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (!user.isPasswordCorrect(oldPassword)) {
        throw new ApiError(400, "Invalid Old Password");
    }

    user.password = newPassword;
    await user.save({ validateBeforeSave: false });
    return res
        .status(200)
        .json(
            new ApiResponse(200, {}, "Password Updated Successfully")
        );

});

const updateUserNameAndFullName = AsyncHandler(async (req, res) => {
    const userId = req.user._id;
    const { userName, fullName } = req.body;
    if (!userId) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (!userName || !fullName) {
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

const updateAvatar = AsyncHandler(async (req, res) => {
    const newAavtarLocalPath = req.file?.path;

    if (!newAavtarLocalPath) {
        throw new ApiError(400, "No avatar file detected");
    }

    const newAvatar = await uploadCloudinary(newAavtarLocalPath);

    if (!newAvatar?.secure_url) {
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


const getImageCategorise = async (req, res) => {
    try {
        const categories = await Category.find();
        return res
            .status(201)
            .json(
                new ApiResponse(
                    201,
                    categories,
                    "Categories feyched successfully"
                )
            )
    } catch (error) {
        throw new ApiError(400, `Error while fetcing Categories: ${error.message}`);
    }
}

const uploadImage = AsyncHandler(async (req, res) => {

    const localImagePath = req.file?.path;
    const { title, description, tags } = req.body;
    const categoryArray = JSON.parse(req.body.categoryArray);

    if (!title || !description || !tags || !categoryArray) {
        throw new ApiError(400, "title, description, tags or category is missing are missing");
    }

    if (!localImagePath) {
        throw new ApiError(400, "image file not found");
    }
    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    let uploadedimage;

    try {
        uploadedimage = await uploadCloudinary(localImagePath);
    } catch (error) {
        console.log(error.message);
    }

    if (!uploadedimage) {
        throw new ApiError(400, "Upload Failed");
    }

    let image;

    try {

        image = await Image.create({
            owner: user._id,
            title: title,
            imageUrl: uploadedimage?.secure_url,
            description: description,
            categories: categoryArray,
            tags: tags
        });

    } catch (error) {
        await deleteCloudinary(uploadedimage?.secure_url);
        throw error;
    }

    if (!image) {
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

const deleteImage = AsyncHandler(async (req, res) => {

    const image = await Image.findById(req.params?.id);
    if (!image) {
        throw new ApiError(404, "image not found");
    }

    if (!image.owner.equals(req.user?._id)) {
        throw new ApiError(401, "Unauthorized Access");
    }

    await deleteCloudinary(image.url);

    await Like.deleteMany({ post: image?._id });
    await Comment.deleteMany({ image: image?._id });
    await Image.deleteOne({ _id: image?._id });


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

const makeComment = AsyncHandler(async (req, res) => {
    const { comment, imageId } = req.body;

    if (!comment?.trim() || !imageId) {
        throw new ApiError(400, "empty comment or image id is missing");
    }

    const user = await User.findById(req.user?._id);
    const image = await Image.findById(imageId);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (!image) {
        throw new ApiError(401, "Image not found");
    }

    const createdComment = await Comment.create({
        owner: user?._id,
        image: image?._id,
        content: comment?.trim()
    });

    if (!createdComment) {
        throw new ApiError(400, "some error occured while creating comment");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                createdComment,
                "Comment created successfully"

            )
        );

});

const deleteComment = AsyncHandler(async (req, res) => {

    const comment = await Comment.findById(req.params?.id);
    if (!comment) {
        throw new ApiError(400, "Comment not found");
    }

    const user = await User.findById(req.user?._id);
    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (!comment.owner.equals(user._id)) {
        throw new ApiError(401, "You are not allowed to delete this Comment");
    }

    try {
        await Comment.deleteOne({ _id: comment._id });

    } catch (error) {
        throw new ApiError(500, "Comment could not be deleted");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Comment deleted successfully"
            )
        );

});

const likeImage = AsyncHandler(async (req, res) => {

    const image = await Image.findById(req.params?.id);
    if (!image) {
        throw new ApiError(404, "Image not found");
    }


    const user = await User.findById(req.user?._id);
    if (!user) {
        throw new ApiError(400, "Unauthorized access");
    }


    try {
        const like = await Like.create({
            owner: user?._id,
            post: image?._id
        });

        if (!like) {
            throw new ApiError(500, "like could not be deleted");
        }

        return res
            .status(201)
            .json(
                new ApiResponse(
                    201,
                    like,
                    "Like Successful"
                )
            );
    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(409, "You have already liked this image");
        }

        throw error;
    }

});


const unlikeImage = AsyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const image = await Image.findById(req.params?.id);

    if (!image) {
        throw new ApiError(404, "Image not found");
    }

    const like = await Like.findOneAndDelete({
        owner: user._id,
        post: image._id
    });

    if (!like) {
        throw new ApiError(404, "You haven't liked this image");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Unliked successfully"
            )
        );
});


const followUser = AsyncHandler(async (req, res) => {
    console.log(req.params?.id);
    const toFollowUser = await User.findById(req.params?.id);
    if (!toFollowUser) {
        throw new ApiError(404, "User not found");
    }

    const user = await User.findById(req.user?._id);
    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    if (toFollowUser?._id.equals(user?._id)) {
        throw new ApiError(400, "You cannot follow yourself");
    }


    const follow = await Follow.create({
        follower: user?._id,
        following: toFollowUser?._id
    });

    if (!follow) {
        throw new ApiError(500, "Follow document could not be cteated");
    }

    return res
        .status(201)
        .json(
            new ApiResponse(
                201,
                follow,
                "Follow succesful"
            )
        );
});

const unfollowUser = AsyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const toUnfollowUser = await User.findById(req.params?.id);

    if (!toUnfollowUser) {
        throw new ApiError(404, "User not found");
    }

    if (user._id.equals(toUnfollowUser._id)) {
        throw new ApiError(400, "You cannot unfollow yourself");
    }

    const follow = await Follow.findOneAndDelete({
        follower: user._id,
        following: toUnfollowUser._id
    });

    if (!follow) {
        throw new ApiError(404, "You are not following this user");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Unfollow successful"
            )
        );
});


const getMyPosts = AsyncHandler(async (req, res) => {

    const user = await User.findById(req.user?._id);

    if (!user) {
        throw new ApiError(401, "Unauthorized Access");
    }

    const posts = await Image.find({ owner: user._id });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                posts,
                "Post fetched successfully"
            )
        );

});


const getImageById = AsyncHandler(async (req, res) => {

    const image = await Image.findById(req.params?.id)
        .populate("owner", "userName fullName avatar");

    if (!image) {
        throw new ApiError(404, "Image not found");
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                image,
                "Image fetched successfully"
            )
        );
});

const getImageComments = AsyncHandler(async (req, res) => {

    const image = await Image.findById(req.params?.id);

    if (!image) {
        throw new ApiError(404, "Image not found");
    }

    const comments = await Comment.find({ image: image._id })
        .populate("owner", "userName fullName avatar")
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                comments,
                "Comments fetched successfully"
            )
        );
});

const getImageLikes = AsyncHandler(async (req, res) => {

    const image = await Image.findById(req.params?.id);

    if (!image) {
        throw new ApiError(404, "Image not found");
    }

    const likes = await Like.find({ post: image._id })
        .populate("owner", "userName fullName avatar");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    likes,
                    totalLikes: likes.length
                },
                "Likes fetched successfully"
            )
        );
});

const getUserFollowers = AsyncHandler(async (req, res) => {

    const profileUser = await User.findById(req.params?.id);

    if (!profileUser) {
        throw new ApiError(404, "User not found");
    }

    const followers = await Follow.find({
        following: profileUser._id
    })
        .populate("follower", "userName fullName avatar");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    followers,
                    totalFollowers: followers.length
                },
                "Followers fetched successfully"
            )
        );
});

const getUserFollowing = AsyncHandler(async (req, res) => {

    const profileUser = await User.findById(req.params?.id);

    if (!profileUser) {
        throw new ApiError(404, "User not found");
    }

    const following = await Follow.find({
        follower: profileUser._id
    })
        .populate("following", "userName fullName avatar");

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {
                    following,
                    totalFollowing: following.length
                },
                "Following fetched successfully"
            )
        );
});

const getUserProfileDetails = AsyncHandler(async (req, res) => {
    const { userName } = req.params;

    if (!userName?.trim()) {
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
                        if: { $in: [req.user?._id, '$following.following'] },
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

    if (!profile?.length) {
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

const getUserPosts = AsyncHandler(async (req, res) => {

    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const posts = await Image
        .find({ owner: user._id })
        .sort({ createdAt: -1 });

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                posts,
                "User posts fetched successfully"
            )
        );

});

const exploreImage = AsyncHandler(async (req, res) => {

    const images = await Image.aggregate([
        {
            $sample: { size: 100 }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner"
            }
        },
        {
            $unwind: "$owner"
        },
        {
            $project: {
                "owner.password": 0,
                "owner.refreshToken": 0
            }
        }
    ]);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                images,
                "images fetched successfully"
            )
        );
});

const getImagesByCategory = AsyncHandler(async (req, res) => {

    const id = req?.params?.id?.trim();
    if (!mongoose.isValidObjectId(id)) {
        throw new ApiError(400, "Invalid category ID");
    }



    const images = await Category.aggregate([
        {
            $match: { _id: new mongoose.Types.ObjectId(id) }
        },
        {
            $lookup: {
                from: "images",
                localField: "_id",
                foreignField: "categories",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            pipeline: [
                                {
                                    $project: {
                                        _id: 1,
                                        userName: 1,
                                        fullName: 1,
                                        avatar: 1
                                    },
                                },
                            ],
                            as: "owner"
                        }
                    },
                    {
                        $unwind: "$owner"
                    }
                ],
                as: "images"
            }
        },
        {
            $project: {
                _id: 1,
                name: 1,
                images: 1
            }
        }
    ]);
    console.log(images);

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                images,
                "images fetched successfully"
            )
        );


});

const getMyProfile = AsyncHandler(async (req, res) => {
    if (!req.user?._id) {
        throw new ApiError(401, "Unauthorized Access");
    }
    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "User fetched Successfully"
            )
        );
});


export {
    //user controllers
    register,
    loginUser,
    logoutUser,
    updateTokens,
    updatePassword,
    updateUserNameAndFullName,
    updateAvatar,
    getUserFollowers,
    getUserFollowing,
    getUserProfileDetails,
    getMyPosts,
    getMyProfile,
    //image controllers
    getImagesByCategory,
    getImageCategorise,
    exploreImage,
    getUserPosts,
    deleteImage,
    uploadImage,
    getImageById,
    getImageLikes,
    //like controllers
    likeImage,
    unlikeImage,
    //comment controllers
    makeComment,
    deleteComment,
    getImageComments,
    //follow controllers
    followUser,
    unfollowUser
};