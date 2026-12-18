import {pair} from '../scripts/pair.mjs'
for(const [id,view] of [['358','hud'],['382','interval'],['nextwave','interval'],['contact-sheet','hero']]){
 pair(`black-rain-${id}`,`references/ref-black-rain-${id}.jpg`,`docs/compare/ours-${view}.jpg`,530)
}
