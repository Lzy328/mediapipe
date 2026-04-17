export interface BeadCategory {
  id: string
  name: string
  icon: string
}

export interface Bead {
  id: string
  categoryId: string
  name: string
  color: string
  size: number        // 珠子半径 (px)，不同珠子大小不同
  gradient: string    // CSS radial-gradient 模拟珠子质感
}

export const categories: BeadCategory[] = [
  { id: 'all', name: '全部', icon: '🔮' },
  { id: 'xingyue', name: '星月菩提', icon: '🌙' },
  { id: 'jingang', name: '金刚菩提', icon: '💎' },
  { id: 'feicui', name: '翡翠', icon: '💚' },
  { id: 'manao', name: '玛瑙', icon: '🔴' },
  { id: 'mila', name: '蜜蜡', icon: '🟡' },
]

export const beads: Bead[] = [
  // 星月菩提
  { id: 'xy-1', categoryId: 'xingyue', name: '星月原籽', color: '#F5E6D3', size: 15, gradient: 'radial-gradient(circle at 35% 35%, #FFF8E7, #D4C4A8 50%, #B8A67C)' },
  { id: 'xy-2', categoryId: 'xingyue', name: '高密星月', color: '#EBD9BC', size: 17, gradient: 'radial-gradient(circle at 30% 30%, #FAF0DC, #CBA87E 55%, #A68B5B)' },
  { id: 'xy-3', categoryId: 'xingyue', name: '陈籽星月', color: '#D4A96A', size: 14, gradient: 'radial-gradient(circle at 35% 35%, #EDC890, #BA8842 55%, #8B5E22)' },
  { id: 'xy-4', categoryId: 'xingyue', name: '顺白星月', color: '#FDF5E6', size: 16, gradient: 'radial-gradient(circle at 33% 33%, #FFFEF5, #EEE0C8 50%, #DCC8A0)' },
  { id: 'xy-5', categoryId: 'xingyue', name: '阴皮星月', color: '#8FBC8F', size: 13, gradient: 'radial-gradient(circle at 35% 35%, #B8E0B8, #6B9B6B 55%, #4A7A4A)' },
  { id: 'xy-6', categoryId: 'xingyue', name: '圆珠星月', color: '#E8D4B8', size: 18, gradient: 'radial-gradient(circle at 32% 32%, #FDF0D8, #DAB88E 52%, #B89540)' },

  // 金刚菩提
  { id: 'jg-1', categoryId: 'jingang', name: '大金刚', color: '#8B6914', size: 22, gradient: 'radial-gradient(circle at 35% 35%, #C4A030, #8B6914 55%, #5C4509)' },
  { id: 'jg-2', categoryId: 'jingang', name: '红皮金刚', color: '#A0522D', size: 20, gradient: 'radial-gradient(circle at 33% 33%, #CD853F, #A0522D 55%, #703E1E)' },
  { id: 'jg-3', categoryId: 'jingang', name: '盘龙纹', color: '#6B4423', size: 21, gradient: 'radial-gradient(circle at 35% 35%, #9C6B3E, #6B4423 55, #3E2510)' },
  { id: 'jg-4', categoryId: 'jingang', name: '梅花桩', color: '#8B4513', size: 19, gradient: 'radial-gradient(circle at 34% 34%, #BC7845, #8B4513 55%, #5C2E0A)' },
  { id: 'jg-5', categoryId: 'jingang', name: '蛤蟆背', color: '#704214', size: 23, gradient: 'radial-gradient(circle at 35% 35%, #A07850, #704214 55%, #46290B)' },
  { id: 'jg-6', categoryId: 'jingang', name: '小金刚', color: '#9C7C38', size: 16, gradient: 'radial-gradient(circle at 32% 32%, #D4B05A, #9C7C38 55%, #6B5208)' },

  // 翡翠
  { id: 'fc-1', categoryId: 'feicui', name: '阳绿翡翠', color: '#50C878', size: 17, gradient: 'radial-gradient(circle at 35% 35%, #7FFFD4, #50C878 55%, #228B22)' },
  { id: 'fc-2', categoryId: 'feicui', name: '紫罗兰', color: '#9966CC', size: 16, gradient: 'radial-gradient(circle at 33% 33%, #C8A2D8, #9966CC 55%, #663399)' },
  { id: 'fc-3', categoryId: 'feicui', name: '冰种翡翠', color: '#E0FFFF', size: 14, gradient: 'radial-gradient(circle at 35% 35%, #FFFFFF, #E0FFFF 50%, #B0E0E6)' },
  { id: 'fc-4', categoryId: 'feicui', name: '黄翡', color: '#EEBB33', size: 18, gradient: 'radial-gradient(circle at 34% 34%, #FFE066, #EEBB33 55%, #CC9200)' },
  { id: 'fc-5', categoryId: 'feicui', name: '墨翠', color: '#2F4F4F', size: 19, gradient: 'radial-gradient(circle at 35% 35%, #4A7070, #2F4F4F 55%, #1A3030)' },
  { id: 'fc-6', categoryId: 'feicui', name: '红翡', color: '#CD5C5C', size: 15, gradient: 'radial-gradient(circle at 32% 32%, #F08080, #CD5C5C 55%, #B22222)' },

  // 玛瑙
  { id: 'mn-1', categoryId: 'manao', name: '红玛瑙', color: '#B22222', size: 15, gradient: 'radial-gradient(circle at 35% 35%, #E07070, #B22222 55%, #8B0000)' },
  { id: 'mn-2', categoryId: 'manao', name: '蓝玛瑙', color: '#4682B4', size: 14, gradient: 'radial-gradient(circle at 33% 33%, #7CB9E8, #4682B4 55%, #27408B)' },
  { id: 'mn-3', categoryId: 'manao', name: '缠丝玛瑙', color: '#E0C0A0', size: 16, gradient: 'radial-gradient(circle at 35% 35%, #FFE4C4, #DEB887 50%, #CD853F)' },
  { id: 'mn-4', categoryId: 'manao', name: '黑玛瑙', color: '#333333', size: 13, gradient: 'radial-gradient(circle at 35% 35%, #666666, #333333 55%, #111111)' },
  { id: 'mn-5', categoryId: 'manao', name: '绿玛瑙', color: '#2E8B57', size: 15, gradient: 'radial-gradient(circle at 34% 34%, #5FCDA8, #2E8B57 55%, #1D6040)' },
  { id: 'mn-6', categoryId: 'manao', name: '白玛瑙', color: '#F5F5F5', size: 12, gradient: 'radial-gradient(circle at 35% 35%, #FFFFFF, #F5F5F5 50%, #DCDCDC)' },

  // 蜜蜡
  { id: 'ml-1', categoryId: 'mila', name: '鸡油黄', color: '#FFD700', size: 20, gradient: 'radial-gradient(circle at 35% 35%, #FFF8DC, #FFD700 55%, #DAA520)' },
  { id: 'ml-2', categoryId: 'mila', name: '蜜糖色', color: '#CC8400', size: 18, gradient: 'radial-gradient(circle at 33% 33%, #FFBF00, #CC8400 55%, #995C00)' },
  { id: 'ml-3', categoryId: 'mila', name: '白蜜蜡', color: '#FFFACD', size: 16, gradient: 'radial-gradient(circle at 35% 35%, #FFFFFF, #FFFACD 50%, #F0E68C)' },
  { id: 'ml-4', categoryId: 'mila', name: '琥珀色', color: '#FF8C00', size: 19, gradient: 'radial-gradient(circle at 34% 34%, #FFB84D, #FF8C00 55%, #CC7000)' },
  { id: 'ml-5', categoryId: 'mila', name: '金绞蜜', color: '#E6BE33', size: 17, gradient: 'radial-gradient(circle at 35% 35%, #FFE566, #E6BE33 55%, #B8941E)' },
  { id: 'ml-6', categoryId: 'mila', name: '老蜜蜡', color: '#B8860B', size: 21, gradient: 'radial-gradient(circle at 32% 32%, #DAA520, #B8860B 55%, #8B6508)' },
]
