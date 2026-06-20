// test-supabase.js
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const env = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8')
  .split(/\r?\n/).reduce((acc, line) => {
    const m = line.match(/^\s*([^#=]+?)\s*=\s*(.*)$/);
    if (m) acc[m[1].trim()] = m[2].trim();
    return acc;
  }, {});

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

(async () => {
  const res = await supabase.from('readings').select('*').order('inserted_at', { ascending: true }).limit(5);
  console.log('status', res.status);
  console.log('error', res.error ? res.error.message : null);
  console.log('rows', res.data?.length);
  console.log(res.data);
})();