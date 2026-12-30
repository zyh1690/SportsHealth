# 训练图核对记录

核对范围为原有 61 张图以及本次新增的 7 张图。逐张对照动作名称、器械、支撑点、侧别、示意阶段和文字提示，并复看了转为 WebP 后的展示效果。原图保留 52 张、替换 9 张。点击动作卡上的图片可查看大图。

每张图只展示一个阶段或有限的姿势，无法由静态图确认节奏、力线变化、适宜负重与舒适程度。此记录只说明图文核对结果，未经临床审定。

## 替换与新增

| 动作 | 文件 | 核对要点 |
| --- | --- | --- |
| 哥本哈根侧桥 | [替换](../src/static/exercises/ex-copenhagen-plank.webp) | 把脚踝远端支撑换成上侧膝与小腿支撑，匹配短杠杆版本。 |
| 行进弓步 | [替换](../src/static/exercises/ex-walking-lunge.webp) | 补上肩背沙袋，保留可先徒手练习的提示。 |
| 土耳其起身 | [替换](../src/static/exercises/ex-turkish-get-up.webp) | 原图停在坐姿，改为同侧手持铃、同侧脚在前的半跪阶段。 |
| 俯卧 Y-T-W | [替换](../src/static/exercises/ex-ytw.webp) | 三个独立画面分别展示手臂位置，去掉重叠的肢体。 |
| 死虫式 | [替换](../src/static/exercises/ex-dead-bug.webp) | 用俯视角呈现对侧手脚延伸。 |
| 弹力带肩外旋 | [替换](../src/static/exercises/ex-band-external-rotation.webp) | 去掉方向有误的箭头，显示毛巾、贴身的肘与带的固定端。 |
| 门框胸肌拉伸 | [替换](../src/static/exercises/ex-doorway-pec-stretch.webp) | 让前臂与门框接触，肘屈约 90 度。 |
| 台阶下放 | [替换](../src/static/exercises/ex-step-down.webp) | 支撑脚在台阶上，另一脚跟轻触地面，脚尖上翘。 |
| Pallof 抗旋转推 | [替换](../src/static/exercises/ex-pallof-press.webp) | 移除指向固定端的箭头，区分双手向前推与弹力带侧向牵拉。 |
| 坐姿绳索划船 | [新增](../src/static/exercises/ex-seated-cable-row.webp) | 双脚抵稳，窄距对握，低位绳索连接到腹前把手。 |
| 胸前高位下拉 | [新增](../src/static/exercises/ex-lat-pulldown.webp) | 采用窄距对握的三角把手，与选读版本一致。 |
| 坐姿器械腿屈伸 | [新增](../src/static/exercises/ex-leg-extension.webp) | 检查膝侧转轴、靠背以及小腿前方的滚垫。 |
| 腕背伸 | [新增](../src/static/exercises/ex-wrist-extension.webp) | 前臂有支撑，手伸出桌沿，手背向上抬起。 |
| 臀桥 | [新增](../src/static/exercises/ex-glute-bridge.webp) | 肩背有支撑，双脚踩实，髋部抬起。 |
| 坐站 | [新增](../src/static/exercises/ex-sit-to-stand.webp) | 椅子在身后，双脚着地，展现离开座面的阶段。 |
| 扶稳单腿站立 | [新增](../src/static/exercises/ex-supported-balance.webp) | 睁眼，手轻触固定支撑，一脚离地。 |

## 保留图的说明

- 单腿罗马尼亚硬拉沿用扶稳徒手版，负重列为可选进阶。单腿下蹲保留非支撑腿屈膝的示意。
- 两种提踵的图中均有固定扶手，分别看直膝和屈膝。面拉文字说明双手与肘的相对位置。
- 膝触墙以足跟贴地为准，测量大脚趾尖至墙的距离。[负重踝背屈测量方法](https://pubmed.ncbi.nlm.nih.gov/11676731/)
- 其余图核对可见姿势与器械。跑跳、投掷和组合动作请结合动作卡中的准备、分段动作提示及停止条件阅读。

## 图像生成记录

使用内置 ImageGen 文生图。保留最终选用的提示词，按下方通用段与各文件的姿势段顺序拼接。所有入库示意图均在本地托管，未截取教练视频。采用 cwebp 质量 84，常规图片宽 1020，三联图宽 1350。

```text
Use case: scientific-educational. SportsHealth exercise instruction card. Landscape 3:2, crisp realistic editorial fitness studio photography, a single adult athletic model in a dark teal training T-shirt, charcoal shorts and grey sneakers, seamless warm ivory studio wall and floor with soft natural shadows. Accurate human proportions, exactly two arms and two legs, correct equipment, pose easily read on a phone, full body visible, no typography, no arrows, no labels, logos, graphic overlays or watermark.
```

### ex-copenhagen-plank.webp

```text
Strict side view of SHORT LEVER Copenhagen side plank, bent-knee adductor exercise. Athlete on his right forearm on floor at frame left, right elbow under shoulder. Body and upper thigh are horizontal, hips lifted. At frame right a short padded bench DIRECTLY SUPPORTS the inside of his TOP LEFT KNEE. His upper thigh lies parallel to floor, the upper knee bends back at 90 degrees so that his foot trails behind on the bench. Lower right leg bends freely underneath the top thigh, does not touch ground. Top hand on hip. Bench edge MUST TOUCH the upper knee just above the joint, NOT the foot or ankle, NOT mid shin. Clearly show knee contact on top of pad.
```

### ex-walking-lunge.webp

```text
Exact side profile showing weighted walking lunge in mid-stride facing right. A single compact horizontal BLACK CYLINDRICAL FITNESS SANDBAG across the back of the shoulders, held securely by two handles, one in each hand, elbows bent and pointing forward. Torso upright. Leading foot flat, knee over midfoot and front thigh roughly parallel with floor. Back knee bent hovering above the floor, back heel lifted. Two natural shoes, both feet fully in frame.
```

### ex-turkish-get-up.webp

```text
One athlete in the HALF-KNEELING stage of the Turkish get-up. Front three-quarter view. Right foot planted forward flat on floor, right knee at 90 degrees, LEFT KNEE resting directly on the floor well behind, left shin trailing along floor. Torso tall. His right arm is locked out straight vertically overhead above his shoulder holding ONE small black kettlebell, wrist neutral, bell resting behind forearm. The planted front foot and loaded overhead arm MUST be on the SAME side of the body. Opposite arm loose by side. Eyes looking up to weight. No bench.
```

### ex-ytw.webp

```text
A single clean instructional TRIPTYCH with three distinct equal-width photos next to each other, top-down orthographic overhead view of the same prone man lying face down, crown of head towards top of each panel, close crop from hands to waist. Arms slightly lifted, thumbs up. LEFT panel: arms both straight diagonally up beyond head at 45 degrees like letter Y. CENTER panel: arms BOTH straight out sideways exactly at shoulder height like a T. RIGHT panel: elbows pulled down near ribs bent 90 degrees, both forearms angled up and out, hands beside the head forming a W. Show three separate positions in individual photos, no overlap between bodies or arms. Each person MUST have only two arms. No text.
```

### ex-dead-bug.webp

```text
Straight overhead camera looking vertically down from the ceiling at an adult on a large charcoal yoga mat demonstrating a contralateral DEAD BUG. His body axis runs vertically with HEAD at TOP of picture. Face UP, back and head resting on mat. On viewer LEFT his arm reaches long past his ear towards top of picture, his knee on that left half bent over the hip at 90 degrees with shin parallel to floor. On viewer RIGHT his leg reaches straight towards bottom of picture, hovering above mat and his arm on that right half extends straight UP towards ceiling. Thus the two extended limbs form a diagonal across the trunk. Show distinct left and right limbs, one arm pointing into camera away from floor and one thigh pointing into camera on opposite side.
```

### ex-band-external-rotation.webp

```text
Front-on waist up photograph of standing resistance band SHOULDER EXTERNAL ROTATION end position. The person faces the camera. Anchor a single narrow teal elastic band to the wall on far RIGHT edge of picture at waist height. Band taut horizontally crossing in front of belly to fist on LEFT of picture. Working upper arm on image LEFT is vertical against the side of the ribcage, a small white rolled towel tucked between elbow and ribs, elbow bent 90 degrees and forearm rotated OUTWARDS horizontally to the LEFT so that his closed fist is clearly FARTHER LEFT than his elbow. Other hand relaxed by other hip. Show wall anchor, fist, towel, elbow.
```

### ex-doorway-pec-stretch.webp

```text
Three-quarter back view of a gentle single-arm doorway chest stretch. Adult standing in an open doorway in a short split stance, one arm up like a goalpost. The entire right FOREARM from bent elbow to wrist is upright resting flush against the front face of the white wide door jamb on the right, palm flat above shoulder, elbow at shoulder height bent 90 degrees. Body slightly forward through doorway, chest opens gently. Other arm relaxed at side. No crossing feet.
```

### ex-step-down.webp

```text
Three-quarter slightly side-on view of controlled forward heel tap step-down in studio. Athlete facing right. His supporting foot is fully flat ON TOP of a single low solid 12cm teal aerobic step, toes at its right edge, knee slightly bent in line with foot, hips back. FREE leg reaches straight forward just beyond the right edge of the step, its heel barely brushes the floor and toes clearly lifted HIGH off floor. Hips level. Arms extend forward for balance. Two distinct uncrossed legs, both shoes shown in profile, one on the small step one on ground. Critical: heel not toes touching floor.
```

### ex-pallof-press.webp

```text
Three-quarter view from slightly above, precise Pallof press. Man standing upright, feet shoulder width and level, shoulders square with hips. Both hands clasped together, arms straight forward out from the middle of his chest, at shoulder level. His chest and face point diagonally towards viewer LEFT. One straight resistance band stretched from both clasped hands towards screen RIGHT to a clearly visible wall anchor at chest height. Arms extend forward and band pulls sideways, forming clear right angle in space. No arrows. No twist.
```

### ex-seated-cable-row.webp

```text
A slightly elevated side view clearly showing a seated close-grip low cable row on a black commercial cable row machine. Seated upright on a flat padded bench facing RIGHT, both feet braced against angled footplates, knees softly bent. Athlete draws a single metal V-handle into upper abdomen with both hands in neutral grip. Wrists straight, elbows close to ribs just behind the torso. ONE taut thin black cable runs horizontally from the V-handle to visible LOW pulley in front of shins on right. Show the cable, handle and foot bracing clearly. No other equipment or people.
```

### ex-lat-pulldown.webp

```text
Front three-quarter angle, clear exercise instructional photo of a seated NEUTRAL CLOSE GRIP lat pulldown. A compact chrome triangle V-BAR HANDLE attached at its single top ring to one perfectly vertical cable from an overhead pulley, in front of the athlete. Show the whole apparatus. This is the same small triangular double D-handle often used for a seated row: TWO parallel short horizontal grips, one in each hand, fists close together (~15 cm apart), thumbs towards body, palms face EACH OTHER. Hands drawing the handle to the front of upper chest, just below chin. Both elbows point down close beside ribs. Upright torso with SLIGHT backward tilt. Seated on a black commercial pulldown machine, knees under black foam roller, both feet flat. Do not use a long horizontal bar. No ropes, no wide grip. Show the attachment shape clearly and both arms.
```

### ex-leg-extension.webp

```text
Side profile facing right. A seated knee extension on a compact professional leg extension machine. Back against upright back pad, hands holding side handles by seat, hips and thighs on seat, knees protrude slightly past seat front at level of machine hinge. Both lower legs parallel, extended almost horizontally IN FRONT of knees, with slight bend. One horizontal black padded roller visibly rests on FRONT OF BOTH lower shins just above ankles, pressing downward against shins. Metal lever arm runs from circular hinge lateral to the knee to the roller. Toes up. No bar under feet.
```

### ex-wrist-extension.webp

```text
Detailed instructive close up from side, crop to forearm, hand and table. Seated adult doing unweighted WRIST EXTENSION range-of-motion rehab. One bare relaxed forearm placed horizontally PALM DOWN along a warm wood table running from left to right, entire forearm supported. Only the right hand hangs freely over the table edge. The back of hand actively lifts slightly above horizontal (20 degrees of wrist extension), all five fingers softly straight pointing diagonally up to the right. Thumb on the near side. Show table edge directly under wrist. Other hand outside frame. No weights or equipment.
```

### ex-glute-bridge.webp

```text
Strict side view. Standard two-legged glute bridge on a dark grey yoga mat. Head, neck, shoulders and arms resting on the mat, face up, chin relaxed, arms straight by the sides hands flat. Hips lifted so the thighs and torso make a single straight diagonal from shoulders to knees, knees bent, shins vertical, feet hip-width and flat. No band or other equipment. Include entire mat.
```

### ex-sit-to-stand.webp

```text
Strict side view facing right, simple chair sit-to-stand exercise. Athlete just starting to rise, buttocks hovering only one inch above a solid wooden dining chair with backrest and no arm rests, knees bent about 90 degrees, both feet hip width flat on ground, shins almost vertical. Hinge torso slightly forward bringing nose over toes, arms extended forwards in front of the body for balance. Show the seat directly below the hips and all chair legs.
```

### ex-supported-balance.webp

```text
Clear front view of supported single leg standing balance exercise. A woman stands tall on her RIGHT leg with right foot flat and right knee slightly soft. Left foot hovers a few inches off the floor, left knee just slightly bent. One hand LIGHTLY touches a fixed waist height rail to her right side, other arm relaxed by her left side. Eyes open, hips level, two distinct shoes. No weights, no leaning, no wobble board.
```
