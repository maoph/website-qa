import fs from 'fs';

async function test() {
  try {
    const res = await fetch('https://archie-core.dev.archie-platform.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'test archie_LAViZ9D76LSLrdRDvi1PWVtrKoGjCtVM',
        'X-Project-Id': '595f98cc-1539-4478-83ff-b89a50d8df9b'
      },
      body: JSON.stringify({
        query: `
          query IntrospectionQuery {
            __schema {
              queryType { fields { name description } }
              mutationType { fields { name description } }
            }
          }
        `
      })
    });
    const data = await res.json();
    fs.writeFileSync('test_out.json', JSON.stringify(data, null, 2), 'utf8');
  } catch(e) { console.error(e); }
}

test();
