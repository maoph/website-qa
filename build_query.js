import fs from 'fs';

const data = JSON.parse(fs.readFileSync('test_out.json', 'utf8'));

const schema = data.data.__schema;
const typesByName = {};
schema.types.forEach(t => { typesByName[t.name] = t; });

function getNamedType(type) {
  if (type.name) return type;
  if (type.ofType) return getNamedType(type.ofType);
  return null;
}

function generateQueryString(fieldName, isMutation) {
  const rootTypeName = isMutation ? schema.mutationType?.name || 'Mutation' : schema.queryType?.name || 'Query';
  const rootType = typesByName[rootTypeName];
  if (!rootType) return '';

  const field = rootType.fields.find(f => f.name === fieldName);
  if (!field) return '';

  let queryStr = isMutation ? 'mutation ' : 'query ';
  let argsStr = '';
  let varsStr = '';

  let variablesObj = {};

  if (field.args && field.args.length > 0) {
    const argsDefs = field.args.map(arg => {
      // Just a simplified type name extraction for the query header
      const buildTypeStr = (t) => {
        if (t.kind === 'NON_NULL') return buildTypeStr(t.ofType) + '!';
        if (t.kind === 'LIST') return '[' + buildTypeStr(t.ofType) + ']';
        return t.name;
      };
      const tStr = buildTypeStr(arg.type);
      variablesObj[arg.name] = ""; // mock value
      return `$${arg.name}: ${tStr}`;
    });
    argsStr = '(' + argsDefs.join(', ') + ')';

    const fieldArgs = field.args.map(arg => `${arg.name}: $${arg.name}`);
    varsStr = '(' + fieldArgs.join(', ') + ')';
  }

  queryStr += `My${fieldName.charAt(0).toUpperCase() + fieldName.slice(1)}${argsStr} {\n`;
  queryStr += `  ${fieldName}${varsStr}`;

  const returnType = getNamedType(field.type);
  if (returnType && (returnType.kind === 'OBJECT' || returnType.kind === 'INTERFACE')) {
    queryStr += ' {\n';
    const tDef = typesByName[returnType.name];
    if (tDef && tDef.fields) {
      // Get first level fields
      tDef.fields.slice(0, 5).forEach(f => {
        const fType = getNamedType(f.type);
        if (fType && (fType.kind === 'SCALAR' || fType.kind === 'ENUM')) {
          queryStr += `    ${f.name}\n`;
        } else if (fType && fType.kind === 'OBJECT') {
             queryStr += `    ${f.name} {\n      id\n    }\n`;
        }
      });
    }
    queryStr += '  }\n';
  } else {
    queryStr += '\n';
  }
  queryStr += '}';

  return { queryCode: queryStr, variablesCode: JSON.stringify(variablesObj, null, 2) };
}

console.log(generateQueryString('stripe_customers', false));
