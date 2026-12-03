// Configuration de construction (electron-builder).
// BINGO_MAX=75 fabrique la version 75 numéros : autre nom, autres fichiers
// .exe, autre dossier de sauvegarde. La version 90 reste intacte.
const max = Number(process.env.BINGO_MAX) || 90;
const suffix = max === 90 ? '' : '-' + max;
const label = max === 90 ? '' : ' ' + max;

module.exports = {
  appId: 'ch.jeanmichmich.bingo' + (max === 90 ? '' : max),
  productName: 'Bingo Jean Mich Mich' + label,
  directories: { output: 'dist' + suffix },
  extraMetadata: {
    bingoMax: max,
    name: 'bingo-jean-mich-mich' + suffix,
    productName: 'Le bingo de Jean Mich Mich' + label
  },
  files: ['src/**/*', 'package.json'],
  win: { target: ['portable', 'nsis'] },
  portable: { artifactName: 'Bingo-Jean-Mich-Mich' + suffix + '-portable.exe' },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    artifactName: 'Bingo-Jean-Mich-Mich' + suffix + '-installation.exe'
  },
  mac: { target: ['dmg', 'zip'], category: 'public.app-category.entertainment' },
  dmg: { artifactName: 'Bingo-Jean-Mich-Mich' + suffix + '.dmg' }
};
