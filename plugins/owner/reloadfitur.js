// cr: Abdul MD
module.exports = {
  name: 'reloadfitur',
  command: ['reloadfitur', 'reload', 'muatulang'],
  category: 'owner',
  desc: 'Muat ulang sab plugin se disk (baad mengedit file manual)',
  owner: true,
  run: async ({ reloadPlugins, plugins, reply }) => {
    const r = reloadPlugins()
    await reply(
      [`🔄 *${r.loaded} plugin dimuat*`, r.failed.length ? `\n⚠️ ${r.failed.length} nakaam:\n${r.failed.slice(0, 8).map((f) => `• ${f.file}: ${String(f.error).slice(0, 80)}`).join('\n')}` : '✅ Tidak ada kegagalan.'].join('\n')
    )
  }
}
