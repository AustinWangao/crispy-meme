# 《砖缝》

探索版本 v0.1｜假设：男声、新中式另类摇滚、个人非商业实验
核心母题：被生活按住的人，仍在砖缝里把根往下钻。

## 歌词

[主歌1]
闹钟响了六遍 我才掀开被单
楼道的声控灯 闪得像在为难
电梯里七个人 谁也不看谁的脸
各自把一口气 藏进衣领里面

[预副歌]
他们说我该稳定 该把棱角磨圆
说三十岁的人 不该再谈远方
可我心里那块 没烧完的炭
一到夜里 就自己发烫

[副歌]
我不肯低头 骨头硌着地面
砖缝里那点绿 是我没交出去的春天
你们要的体面 我买不起 也不换
等风一过 我把根 往更深处钻

[主歌2]
工位上的绿萝 比我先学会弯腰
会议室的灯 亮得没有拂晓
工资条上的数字 一年比一年少
辞职信写了七遍 又揉成团扔掉

[预副歌]
他们说我该稳定 该把棱角磨圆
说三十岁的人 不该再谈远方
可我心里那块 没烧完的炭
一到夜里 就自己发烫

[副歌]
我不肯低头 骨头硌着地面
砖缝里那点绿 是我没交出去的春天
你们要的体面 我买不起 也不换
等风一过 我把根 往更深处钻

[桥段]
我妈打电话来 问我最近好不好
我说挺好的 就是有点睡不着
她说儿啊 累了就回来吧
我说妈 再等等 我还没到

[末副歌]
我不肯低头 骨头硌着地面
砖缝里那点绿 是我没交出去的春天
你们要的体面 我买不起 也不换
等风一过 我把根 往更深处钻

[尾]
还没到
我还没到

## 押韵自检

| 段落 | 韵脚 | 判断 |
|---|---|---|
| 主歌1 | 单/难/脸/面 | an、ian 通押 |
| 预副歌 | 圆/远 · 炭/烫 | 两两成对，非全段同韵 |
| 副歌 | 面/天/换/钻 | ian、an、uan 通押 |
| 主歌2 | 腰/晓/少/掉 | ao 全押 |
| 桥段 | 好/着/吧/到 | ao 全押 |

## 结构化生成 brief（可直接投喂）

### Global Metadata
Chinese alternative rock fused with modern folk. 100–104 BPM, 4/4, minor tonality coloring (羽调式). Emotional arc: restrained and heavy in verses, accumulating pressure through pre-chorus, opened and gritty in chorus, stripped and vulnerable in bridge, resolute rather than triumphant at the end. Production aims for an intimate, slightly lo-fi band recording — audible room, real drum kit, no glossy pop sheen.

### Vocal Details
Male lead, mid-low register, close-mic intimate delivery in verses approaching spoken word, restrained vibrato. Pre-chorus gradually rises without shouting. Chorus opens up with gritty, worn edge but stays controlled — no sustained screaming. Bridge drops to fragile, near-whispered honesty. Backing vocals only in the final chorus, low in the mix, like a crowd far away.

### Arrangement
- Intro: 5–8s. Ruan playing a clipped syncopated riff, muted electric guitar answering it; low bass drone; a distant xiao phrase. No full drums yet.
- Verse 1: drums enter minimal (kick, rim), bass sparse, ruan and muted guitar trade short phrases. Vocal stays low and dry.
- Pre-chorus: guitar eighth-notes tighten, kick pattern pushes forward, xiao reappears faintly. Tension without release.
- Chorus 1: distorted guitars open wide, full kit, bass sustains. Vocal doubles an octave only at the last line.
- Verse 2: pull back to verse density, add a dry tremolo guitar layer. Slightly more motion than verse 1.
- Chorus 2: same core, add a counter-melody on ruan underneath the vocal.
- Bridge: sudden drop. Only voice, one clean guitar, distant xiao. Leave half a beat of silence before the final line.
- Final chorus: full band, double-time hi-hat feel, restrained suona counter-line entering late and low — texture, not fanfare.
- Outro: unresolved. Riff returns alone, then a single sustained chord cut off abruptly.

## 已生成的音色参考

`intro_v1.wav` — 60 秒器乐引子，用于验证音色方向（中阮/闷音吉他切分动机、箫的远句、鼓组轻入）。
平台自动识别风格：Rock / Alternative Rock / Chinese Style，无人声。

技术体检：59.94s｜44.1kHz｜16bit 立体声｜峰值 0 dBFS（已触顶，存在削波风险）｜RMS ≈ -16 dBFS。

## 下一轮待定

1. 是否把“砖缝”这个隐喻作为全曲唯一中国意象，其余民乐只做音色、不做符号。
2. “星星摇滚”如指新金属，副歌需改为更硬的下拨与嘶吼，桥段必须保留脆弱感。
3. 发行前确认模型许可：商用路线应避开 YuE2 权重（CC BY-NC 4.0）与 MuLaCover（输出非商业）。
