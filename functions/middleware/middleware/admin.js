// Admin middleware to check if user is admin
const admin = (req, res, next) => {
  console.log('Admin middleware - User:', req.user);
  console.log('Admin middleware - User role:', req.user?.role);
  
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Admin privileges required.'
    });
  }
};

module.exports = { admin };
