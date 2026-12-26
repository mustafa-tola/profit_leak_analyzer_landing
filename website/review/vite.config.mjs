import react from '@vitejs/plugin-react';

export default ({command}) => {
  if (command !== 'serve') throw new Error('Translation preview is development-only');
  return {
    plugins: [react(), {
      name: 'local-translation-review',
      apply: 'serve',
      enforce: 'pre',
      transformIndexHtml: { order: 'pre', handler: html =>
        html.replace('/src/index.tsx','/review/entry.tsx') },
      transform(code, id) {
        // Only adapt presentation of the four static examples. Leave live data untouched.
        if (id.endsWith('/components/SampleFindingsTable.tsx'))
          return code.replace('map((row)', 'map((row,index)')
            .replace('{row.rule}', "{t('workspace.dashboard.rules.'+['sd02','pv07','ch03','ch05'][index]+'.name')}")
            .replace('{row.reference}</span>', '<bdi dir="ltr">{row.reference}</bdi></span>')
            .replace('{row.amount}', '<bdi dir="ltr">{row.amount}</bdi>');
        if (id.endsWith('/components/dashboard/DashboardLayout.tsx'))
          return code.replace('items={data.findings}',
            "items={live ? data.findings : data.findings.map((item,index)=>({...item,title:t(indexedKey('dashboard.findings',index,'.title'))}))}");
        if (id.endsWith('/components/LanguageSelector.tsx'))
          return 'export function LanguageSelector() { return null }';
      },
    }],
    server: {
      host: '127.0.0.1', port: 5187, strictPort: true,
      headers: { 'X-Robots-Tag':'noindex, nofollow' },
      watch: { ignored: ['**/*.zip','**/review/screens/**'] }
    }
  };
};
