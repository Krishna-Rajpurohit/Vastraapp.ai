// Single source of truth for the AI Workforce feature list — the hero's
// hexagon panel, footer navigation, side workforce navigator and closing
// "team" grid all read from here. Order = page scroll order. VastraApp MCP is
// the seventh specialist: last on the page, the centre of the hero hexagon.
//
// `sectionId` is the landing-page section; `page` is the dedicated route when
// one exists. linkFor() prefers the page and falls back to `/#section`, which
// App's ScrollManager smooth-scrolls to from any route.
import photoshootIcon from '../../assets/icons_agents_first_page_webp/ai-photoshoot.webp'
import misIcon from '../../assets/icons_agents_first_page_webp/ai-mis-assistant.webp'
import dataEntryIcon from '../../assets/icons_agents_first_page_webp/ai-data-entry-operator.webp'
import callingIcon from '../../assets/icons_agents_first_page_webp/ai-calling-agent.webp'
import imageSearchIcon from '../../assets/icons_agents_first_page_webp/ai-image-search.webp'
import planningIcon from '../../assets/icons_agents_first_page_webp/smart-buisness-planning.webp'
import mcpIcon from '../../assets/icons_agents_first_page_webp/vastraapp-mcp.svg'

export const FEATURES = [
  { sectionId: 'ai-model-photoshoot', page: '/ai-model-photoshoot', label: 'AI Model Photoshoot', gain: 'Catalog-ready model shots from a fabric photo', icon: photoshootIcon },
  { sectionId: 'ai-mis-assistant', page: '/ai-mis-assistant', label: 'AI MIS Assistant', gain: 'Plain-language answers from your business data', icon: misIcon },
  { sectionId: 'ai-data-entry-operator', label: 'AI Data Entry Operator', gain: 'Spoken orders become complete ERP records', icon: dataEntryIcon },
  { sectionId: 'ai-calling-agent', label: 'AI Calling Agent', gain: 'Routine business calls, handled and logged', icon: callingIcon },
  { sectionId: 'ai-image-search', label: 'AI Image Search', gain: 'Find lookalikes inside your own catalog', icon: imageSearchIcon },
  { sectionId: 'smart-business-planning', label: 'Smart Business Planning', gain: 'Repeat workflows, generated on demand', icon: planningIcon },
  { sectionId: 'vastraapp-mcp', label: 'VastraApp MCP', gain: 'Your business insights, inside ChatGPT and Claude', icon: mcpIcon },
]

export const FEATURE_SECTION_IDS = FEATURES.map(f => f.sectionId)

export const linkFor = feature => feature.page ?? `/#${feature.sectionId}`
