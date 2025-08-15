const jwt = require('jsonwebtoken');

function auth(req, res, next){
    const token = req.cookies.token;
    if(!token){
        return res.status(401).redirect('/user/login');
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if(!decoded){
            return res.status(401).redirect('/user/login');
        }
        req.user = decoded; // Attach user info to request
        return next();
    }
    catch(err){
        console.error(err);
        return res.status(401).redirect('/user/login');
    }

}
module.exports = auth;