const { pool } = require('../config/db');
async function notify(userId,message,type='info',projectId=null,taskId=null) {
  if (!userId) return;
  await pool.execute('INSERT INTO notifications (user_id,message,type,related_project_id,related_task_id) VALUES (?,?,?,?,?)',[userId,message,type,projectId,taskId]);
}
module.exports = { notify };
