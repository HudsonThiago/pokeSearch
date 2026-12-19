import { getTypeIcon, getTypeLabel } from '@/lib/pokemonTypes'
import type { SelectOption } from './Select'

/**
 * Opções de um Select de tipo, com o ícone de cada um, sem repetir e em ordem alfabética. No
 * mobile, dentro do campo (o gatilho é um <button>) o ícone some para o nome caber junto do
 * botão de limpar; na lista de opções ele continua.
 */
export function getTypeSelectOptions(types: Iterable<string>): SelectOption[] {
  return [...new Set(types)]
    .sort((a, b) => getTypeLabel(a).localeCompare(getTypeLabel(b), 'en'))
    .map((type) => {
      const iconUrl = getTypeIcon(type)
      return {
        value: type,
        textValue: getTypeLabel(type),
        label: (
          <>
            {iconUrl && (
              <img
                src={iconUrl}
                alt=""
                className="size-5 shrink-0 rounded-full max-sm:in-[button]:hidden"
              />
            )}
            {getTypeLabel(type)}
          </>
        ),
      }
    })
}
