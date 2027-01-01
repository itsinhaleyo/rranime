const REACTION_OPTIONS = [
    ['peak', 'Peak'], ['mid', 'Mid'], ['crying', 'Crying'], ['sus', 'Sus'],
    ['angry', 'Angry'], ['good', 'Good'], ['funny', 'Funny'],
    ['shocked', 'Shocked'], ['wholesome', 'Wholesome']
].map(([id, label]) => ({ id, label, image: `/reactions/${id}.gif` }));

let tableReady;
function ensureEpisodeReactionsTable(db) {
    if (!tableReady) {
        tableReady = db.query(`CREATE TABLE IF NOT EXISTS episode_reactions (
            user_id VARCHAR(100) NOT NULL,
            anime_id INT NOT NULL,
            episode_number INT NOT NULL,
            reaction VARCHAR(20) NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (user_id, anime_id, episode_number),
            INDEX idx_episode_reactions (anime_id, episode_number, reaction)
        )`).catch(error => { tableReady = undefined; throw error; });
    }
    return tableReady;
}

async function getEpisodeReactions(db, animeId, episode, userId) {
    await ensureEpisodeReactionsTable(db);
    const [rows] = await db.execute(`SELECT reaction, COUNT(*) AS total,
        MAX(CASE WHEN user_id = ? THEN 1 ELSE 0 END) AS mine
        FROM episode_reactions WHERE anime_id = ? AND episode_number = ? GROUP BY reaction`,
    [String(userId), animeId, episode]);
    const counts = Object.fromEntries(REACTION_OPTIONS.map(option => [option.id, 0]));
    let selected = null;
    for (const row of rows) {
        if (!Object.hasOwn(counts, row.reaction)) continue;
        counts[row.reaction] = Number(row.total);
        if (Number(row.mine)) selected = row.reaction;
    }
    return { options: REACTION_OPTIONS, counts, selected };
}

module.exports = { REACTION_OPTIONS, ensureEpisodeReactionsTable, getEpisodeReactions };
