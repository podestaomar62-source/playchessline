// Piece outlines in a 180-unit square. The king's two counters stay transparent.
const shapes={
B:['M66 135 C34 103 48 65 79 40 C69 26 86 11 97 21 Q101 25 101 31 Q80 57 82 93 H96 Q95 66 106 46 C137 73 138 112 116 134Z',
'M86 38 Q53 67 49 102 Q48 61 86 38 M78 40 Q73 19 93 20 Q80 23 78 40',
'M99 33 Q76 63 82 93 Q65 85 99 33 M118 63 Q133 109 85 131 H121 Q141 91 118 63'],
Q:['M57 135 L33 76 A14 14 0 1 1 48 69 L63 86 L65 48 A14 14 0 1 1 78 47 L90 80 L102 47 A14 14 0 1 1 115 48 L118 86 L133 69 A14 14 0 1 1 148 76 L124 135Z',
'M23 70 Q19 49 41 52 Q26 54 23 70 M58 42 Q54 19 77 24 Q61 25 58 42 M99 42 Q95 19 118 24 Q103 25 99 42 M134 70 Q129 49 152 52 Q136 54 134 70',
'M145 67 Q112 127 72 131 L127 136Z'],
P:['M44 161 Q44 142 56 134 Q74 124 78 102 H67 Q63 101 63 93 L75 84 A23 23 0 1 1 105 84 L117 93 Q117 102 113 102 H102 Q105 124 124 134 Q136 142 136 161Z',
'M69 78 Q64 48 91 44 Q73 51 69 78 M63 94 L79 84 L73 94Z M46 159 Q46 143 60 133 Q76 121 79 102 Q82 128 65 137 Q52 144 46 159',
'M108 49 Q119 78 88 84 Q107 81 104 61Z M95 84 L108 94 L105 102 H78 Q100 133 128 139 L101 103 L122 99Z'],
N:['M55 137 C61 108 101 100 88 81 Q74 97 61 95 C52 95 55 107 48 106 Q22 102 31 87 L45 66 C50 55 50 45 60 40 C68 36 63 22 72 21 L85 33 C127 38 150 72 137 118 L132 137Z',
'M65 44 L82 35 Q77 47 65 44',
'M98 37 C151 67 117 106 103 132 L137 139 L153 67Z M51 102 Q55 81 62 88 Q77 99 96 65 Q100 84 86 94 L87 84 Q69 97 58 97Z'],
K:['M56 139 C48 120 22 111 22 87 C22 57 45 45 76 57 L79 46 H69 V28 H81 V16 H99 V28 H111 V46 H100 L103 57 C134 45 158 57 158 87 C158 111 132 120 124 139Z M76 83 C59 71 46 83 54 95 L68 109 H76Z M104 83 C121 71 134 83 126 95 L112 109 H104Z',
'M27 85 Q30 49 69 57 Q36 57 27 85',
'M139 56 Q160 88 144 101 L112 135 H130 L165 98Z'],
R:['M53 138 L60 75 Q49 71 49 63 L47 39 Q54 35 64 35 L68 51 H77 L79 33 Q90 31 101 33 L103 51 H112 L116 35 Q126 35 133 39 L131 63 Q131 71 120 75 L127 138Z',
'M55 76 Q90 69 120 76',
'M128 37 Q125 68 111 72 Q82 71 73 74 Q108 75 113 132 L128 134 L121 75 L138 64Z']}
export function roundedURL(key){
const dark=key[0]==='b',type=key[1],ink=dark?'#201e1e':'#403e3e',fill=dark?'#5c5858':'#fafafa'
const [shape,shine,shade]=shapes[type]
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><defs><clipPath id="c"><path d="${shape}" clip-rule="evenodd"/></clipPath></defs>
<path d="${shape}" fill="${fill}" fill-rule="evenodd"/>
<g clip-path="url(#c)"><path fill="${dark?'#898483':'#fff'}" d="${shine}"/><path fill="${dark?'#403d3d':'#d2cfcf'}" d="${shade}"/></g>
<g stroke="${ink}" stroke-width="3.8" stroke-linejoin="round"><path fill="none" d="${shape}"/>
${type==='P'?'<path d="M76 102H104" stroke-width="2.5"/>':`<path fill="${fill}" d="M39 161V153C39 134 44 131 90 131S141 134 141 153V161Z"/><path stroke="none" fill="${dark?'#888381':'#fff'}" d="M44 146Q45 133 90 133T136 146Q124 139 90 139T44 146"/>`}
${type==='N'?'<path stroke="none" fill="'+(dark?'#f3eeee':ink)+'" d="M64 61 Q67 46 77 51 Q82 57 72 60Z"/>':''}
${type==='R'?'<path fill="none" d="M60 75Q90 69 120 75"/>':''}</g></svg>`
return 'data:image/svg+xml,'+encodeURIComponent(svg)}
