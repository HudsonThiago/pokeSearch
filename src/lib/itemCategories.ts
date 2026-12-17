// Categorias de item da PokéAPI, com o bolso da mochila de cada uma e o nome em
// inglês para exibir (o slug da API não serve direto). Ficam na ordem dos bolsos.
export const itemCategories = [
  // Diversos
  { name: 'collectibles', pocket: 'misc', label: 'Collectibles' },
  { name: 'evolution', pocket: 'misc', label: 'Evolution' },
  { name: 'spelunking', pocket: 'misc', label: 'Spelunking' },
  { name: 'held-items', pocket: 'misc', label: 'Held items' },
  { name: 'choice', pocket: 'misc', label: 'Choice items' },
  { name: 'effort-training', pocket: 'misc', label: 'Effort training' },
  { name: 'bad-held-items', pocket: 'misc', label: 'Bad held items' },
  { name: 'training', pocket: 'misc', label: 'Training' },
  { name: 'plates', pocket: 'misc', label: 'Plates' },
  { name: 'species-specific', pocket: 'misc', label: 'Species-specific' },
  { name: 'type-enhancement', pocket: 'misc', label: 'Type enhancement' },
  { name: 'loot', pocket: 'misc', label: 'Loot' },
  { name: 'mulch', pocket: 'misc', label: 'Mulch' },
  { name: 'dex-completion', pocket: 'misc', label: 'Dex completion' },
  { name: 'scarves', pocket: 'misc', label: 'Scarves' },
  { name: 'jewels', pocket: 'misc', label: 'Jewels' },
  { name: 'mega-stones', pocket: 'misc', label: 'Mega Stones' },
  { name: 'memories', pocket: 'misc', label: 'Memories' },
  { name: 'species-candies', pocket: 'misc', label: 'Species candies' },
  { name: 'dynamax-crystals', pocket: 'misc', label: 'Dynamax crystals' },
  { name: 'curry-ingredients', pocket: 'misc', label: 'Curry ingredients' },
  { name: 'tera-shard', pocket: 'misc', label: 'Tera Shards' },
  { name: 'sandwich-ingredients', pocket: 'misc', label: 'Sandwich ingredients' },
  { name: 'tm-materials', pocket: 'misc', label: 'TM materials' },
  { name: 'picnic', pocket: 'misc', label: 'Picnic' },
  // Remédios
  { name: 'vitamins', pocket: 'medicine', label: 'Vitamins' },
  { name: 'healing', pocket: 'medicine', label: 'Healing' },
  { name: 'pp-recovery', pocket: 'medicine', label: 'PP recovery' },
  { name: 'revival', pocket: 'medicine', label: 'Revival' },
  { name: 'status-cures', pocket: 'medicine', label: 'Status cures' },
  { name: 'nature-mints', pocket: 'medicine', label: 'Nature mints' },
  // Poké Balls
  { name: 'standard-balls', pocket: 'pokeballs', label: 'Standard balls' },
  { name: 'special-balls', pocket: 'pokeballs', label: 'Special balls' },
  { name: 'apricorn-balls', pocket: 'pokeballs', label: 'Apricorn balls' },
  // Máquinas
  { name: 'all-machines', pocket: 'machines', label: 'Machines' },
  // Berries
  { name: 'effort-drop', pocket: 'berries', label: 'EV reduction' },
  { name: 'medicine', pocket: 'berries', label: 'Medicine' },
  { name: 'other', pocket: 'berries', label: 'Other' },
  { name: 'in-a-pinch', pocket: 'berries', label: 'In a pinch' },
  { name: 'picky-healing', pocket: 'berries', label: 'Picky healing' },
  { name: 'type-protection', pocket: 'berries', label: 'Type protection' },
  { name: 'baking-only', pocket: 'berries', label: 'Baking only' },
  { name: 'catching-bonus', pocket: 'berries', label: 'Catching bonus' },
  // Cartas
  { name: 'all-mail', pocket: 'mail', label: 'Mail' },
  // Batalha
  { name: 'stat-boosts', pocket: 'battle', label: 'Stat boosts' },
  { name: 'flutes', pocket: 'battle', label: 'Flutes' },
  { name: 'miracle-shooter', pocket: 'battle', label: 'Miracle Shooter' },
  // Itens-chave
  { name: 'event-items', pocket: 'key', label: 'Event items' },
  { name: 'gameplay', pocket: 'key', label: 'Gameplay' },
  { name: 'plot-advancement', pocket: 'key', label: 'Plot advancement' },
  { name: 'unused', pocket: 'key', label: 'Unused' },
  { name: 'apricorn-box', pocket: 'key', label: 'Apricorn box' },
  { name: 'data-cards', pocket: 'key', label: 'Data cards' },
  { name: 'z-crystals', pocket: 'key', label: 'Z-Crystals' },
] as const

export type ItemCategoryName = (typeof itemCategories)[number]['name']
