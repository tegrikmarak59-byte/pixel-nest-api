const AsyncHandler = (asyncFunction) => (req, res, next) => {
    Promise.resolve(asyncFunction(req, res, next))
    .catch((error) => next(error));
}

export { AsyncHandler };