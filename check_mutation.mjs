

async function check() {
    // We assume the DB URL is standard or we get it from env. 
    // Wait, the project is Vite, I will parse the .env file
    const fs = await import('fs');
    const env = fs.readFileSync('./.env', 'utf-8');
    const dbUrlMatch = env.match(/VITE_DB_API_URL=([^\n]+)/);
    const dbApiUrl = dbUrlMatch ? dbUrlMatch[1].trim() : null;
    
    if (!dbApiUrl) throw new Error("No URL found");

    const query = `
    query {
        __schema {
            mutationType {
                name
                fields {
                    name
                    args {
                        name
                        type { name kind ofType { name kind } }
                    }
                }
            }
        }
    }`;

    const res = await fetch(dbApiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
    });
    const json = await res.json();
    
    const mutations = json.data.__schema.mutationType.fields;
    const updateMutations = mutations.filter(m => m.name.toLowerCase().includes('query') || m.name.toLowerCase().includes('queries'));
    console.log(JSON.stringify(updateMutations, null, 2));
}
check();
