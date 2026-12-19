require('dotenv').config();
const path=require('path'); const express=require('express'); const session=require('express-session'); const helmet=require('helmet'); const rateLimit=require('express-rate-limit');
const {checkDatabase}=require('./config/db'); const api=require('./routes/api'); const {health}=require('./controllers/healthController'); const {notFound,errorHandler}=require('./middleware/errors');
const app=express();
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:{directives:{defaultSrc:["'self'"],styleSrc:["'self'","'unsafe-inline'","https://fonts.googleapis.com"],fontSrc:["'self'","https://fonts.gstatic.com"],scriptSrc:["'self'"],imgSrc:["'self'","data:"]}}}));
app.use(express.json({limit:'1mb'})); app.use(express.urlencoded({extended:false}));
app.use(session({name:'taskora.sid',secret:process.env.SESSION_SECRET||'development-only-change-this-secret',resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:'lax',secure:process.env.SESSION_COOKIE_SECURE==='true',maxAge:1000*60*60*8}}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}));
app.use('/api',api); app.get('/api/health',health);
app.use(express.static(path.join(__dirname,'../frontend'))); app.get('*',(req,res)=>res.sendFile(path.join(__dirname,'../frontend/index.html')));
app.use(notFound); app.use(errorHandler);
const port=Number(process.env.PORT||3000);
if(require.main===module){app.listen(port,async()=>{console.log(`Taskora is running at http://localhost:${port}`);try{await checkDatabase();console.log('MySQL database connection: OK');}catch(e){console.error('MySQL connection unavailable. Check .env and run database/schema.sql.');console.error(e.message);}});}
module.exports=app;
