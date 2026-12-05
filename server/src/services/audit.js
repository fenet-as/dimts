async function writeAuditLog(dbClient, { actorId = null, actorRole, actorLabel, action, targetType, targetId }) {
  await dbClient.query(
    `INSERT INTO audit_logs (actor_id, actor_role, actor_label, action, target_type, target_id)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [actorId, actorRole, actorLabel || null, action, targetType, targetId ? String(targetId) : null]
  );
}

module.exports = { writeAuditLog };
