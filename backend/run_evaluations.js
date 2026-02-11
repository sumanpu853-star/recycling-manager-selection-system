import mysql from 'mysql2/promise';

// --- Configuration ---
const DB_CONFIG = {
    host: '127.0.0.1',
    user: 'root', // Change to your MySQL user
    password: 'Suman@1999', // Change to your MySQL password
    database: 'recycling_manager_selection_db'
};


const USE_REAL_AI = false; 


async function callAI(promptText) {
    if (USE_REAL_AI) {
        // TODO: Insert real fetch() call to OpenAI/Gemini here
        throw new Error("Real AI integration not yet implemented.");
    } else {
        // Mocking the AI response to save time and API credits during development
        const randomScore = Math.floor(Math.random() * (95 - 40 + 1)) + 40; // Score between 40-95
        return JSON.stringify({
            score: randomScore,
            rationale: `Candidate demonstrates adequate capabilities based on their background. The score of ${randomScore} reflects their alignment with our required operational standards.`
        });
    }
}

// --- Main Execution ---
async function runEvaluations() {
    console.log("🚀 Starting AI Evaluation Pipeline...");
    const connection = await mysql.createConnection(DB_CONFIG);

    try {
        // 1. Fetch all candidates and criteria
        const [candidates] = await connection.execute('SELECT id, current_role, years_experience, skills, resume_summary FROM candidates');
        const [criteriaList] = await connection.execute('SELECT id, criteria_name FROM evaluation_criteria');

        console.log(`Found ${candidates.length} candidates and ${criteriaList.length} criteria. Processing...\n`);

        for (const candidate of candidates) {
            for (const criteria of criteriaList) {
                // Check if this candidate/criteria combo already exists to avoid duplicates
                const [existing] = await connection.execute(
                    'SELECT id FROM evaluations WHERE candidate_id = ? AND criteria_id = ?',
                    [candidate.id, criteria.id]
                );

                if (existing.length > 0) continue; // Skip if already evaluated

                // 2. Build the "Prompt" (In a real app, we'd load the .md files here)
                const prompt = `Evaluate candidate for ${criteria.criteria_name}. Role: ${candidate.current_role}. Exp: ${candidate.years_experience}. Skills: ${candidate.skills}`;
                
                // 3. Call the AI
                const aiResponseText = await callAI(prompt);
                
                try {
                    // 4. Parse the strict JSON format we demanded in our prompts
                    const result = JSON.parse(aiResponseText);

                    // 5. Save to Database
                    await connection.execute(
                        'INSERT INTO evaluations (candidate_id, criteria_id, score, ai_rationale) VALUES (?, ?, ?, ?)',
                        [candidate.id, criteria.id, result.score, result.rationale]
                    );

                    console.log(`✅ Evaluated Candidate #${candidate.id} for '${criteria.criteria_name}': Score ${result.score}`);
                } catch (parseError) {
                    console.error(`❌ Failed to parse JSON for Candidate #${candidate.id}. AI Output:`, aiResponseText);
                }
            }
        }
        
        console.log("\n🎉 All evaluations completed successfully!");
        
        // Show off the results using the View we created!
        const [leaderboard] = await connection.execute('SELECT * FROM candidate_leaderboard LIMIT 5');
        console.table(leaderboard);

    } catch (error) {
        console.error("Database error:", error);
    } finally {
        await connection.end();
    }
}

runEvaluations();
