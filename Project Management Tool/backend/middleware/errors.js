function notFound(req,res) { res.status(404).json({message:'API route not found.'}); }
function errorHandler(err,req,res,next) { console.error(err); if (res.headersSent) return next(err); const status = err.status || 500; res.status(status).json({message: status===500 ? 'Something went wrong. Please try again.' : err.message}); }
module.exports = { notFound, errorHandler };
