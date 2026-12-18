function notFound(req,res){res.status(404).json({success:false,message:'API endpoint not found.'});}
function errorHandler(err,req,res,next){ console.error(err); if(res.headersSent) return next(err); res.status(err.status||500).json({success:false,message:process.env.NODE_ENV==='production'?'Something went wrong.':(err.message||'Internal server error.')}); }
module.exports={notFound,errorHandler};
