<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { useBraceletStore } from '@/stores/bracelet'
import type { Bead } from '@/mock/beadData'

const store = useBraceletStore()

const canvasEl = ref<HTMLCanvasElement | null>(null)

// ===== 常量 =====
const SIZE = 420               // 画布尺寸（放大以容纳更多珠子）
const MIN_RADIUS = 100         // 最小圆环半径
const MAX_RADIUS = 180         // 最大圆环半径（不超过画布）
const BEAD_GAP_PX = 3          // 珠子之间最小间距（像素）
const START_ANGLE = -Math.PI / 2 // 12点方向（弧度）
const LONG_PRESS_MS = 300
const MOVE_THRESHOLD = 10

let dpr = 1
let CX = SIZE / 2             // 动态居中，onMounted 中赋值
let CY = SIZE / 2

/** 获取当前实际圆环半径 */
let currentRadius = ref(MIN_RADIUS)

// ===== 每颗珠子的独立角度（核心：不均匀分布） =====
const beadAngles = ref<number[]>([])

/**
 * 将被拖拽的珠子从原位置移除并插入到 targetPos
 * targetPos 是在「剩余 N-1 颗珠子」中的位置（0~N-1）
 */
function insertBeadAtTarget(dragIdx: number, targetPos: number) {
  const beads = store.selectedBeads
  if (dragIdx < 0 || dragIdx >= beads.length) return

  // 从数组取出被拖拽的珠子
  const [moved] = beads.splice(dragIdx, 1)
  // 插入到剩余数组中的目标位置
  beads.splice(targetPos, 0, moved)
}

function syncBeadAngles() {
  const beads = store.selectedBeads
  const len = beads.length
  if (len === 0) {
    beadAngles.value = []
    currentRadius.value = MIN_RADIUS
    return
  }

  // ===== 所有尺寸计算统一用物理像素（乘 dpr） =====
  const effectiveDpr = dpr || 1

  // 根据所有珠子实际尺寸（含 dpr）计算半径
  currentRadius.value = calcRadiusWithDpr(beads, effectiveDpr)

  const R = currentRadius.value
  // 全部重新分布：每颗珠子按实际尺寸计算所占弧度
  const arcs: number[] = []
  let totalArc = 0
  for (const b of beads) {
    const diam = (b.size ?? BEAD_FALLBACK_R) * 2 * effectiveDpr
    const safeRatio = Math.min(diam / (2 * R), 0.99)
    const beadArc = 2 * Math.asin(safeRatio)
    const gapArc = (BEAD_GAP_PX * 2 * effectiveDpr) / R
    const arc = beadArc + gapArc
    arcs.push(arc)
    totalArc += arc
  }

  const scale = totalArc > Math.PI * 2 ? (Math.PI * 2) / totalArc : 1

  const newAngles: number[] = []
  let angle = START_ANGLE
  for (let i = 0; i < len; i++) {
    newAngles.push(angle)
    angle += arcs[i] * scale
  }
  beadAngles.value = newAngles
}

/** 考虑 dpr 的半径计算 */
function calcRadiusWithDpr(beads: Bead[], dp: number): number {
  if (beads.length === 0) return MIN_RADIUS
  let lo = MIN_RADIUS
  let hi = MAX_RADIUS
  for (let iter = 0; iter < 20; iter++) {
    const mid = Math.floor((lo + hi) / 2)
    let total = 0
    for (const b of beads) {
      const diam = (b.size ?? BEAD_FALLBACK_R) * 2 * dp
      const safeRatio = Math.min(diam / (2 * mid), 0.99)
      total += 2 * Math.asin(safeRatio)
      total += (BEAD_GAP_PX * 2 * dp) / mid
    }
    if (total <= Math.PI * 2 + 0.01) {
      hi = mid
    } else {
      lo = mid + 1
    }
  }
  return Math.min(hi, MAX_RADIUS)
}

// ===== 拖拽状态 =====
interface DragState {
  active: boolean
  beadIndex: number   // 拖拽中的珠子索引
  dragAngle: number   // 当前拖拽角度（弧度，用于松手后吸附）
  dragX: number       // 自由拖拽的画布 X 坐标
  dragY: number       // 自由拖拽的画布 Y 坐标
  startX: number
  startY: number
}

const drag = ref<DragState>({
  active: false,
  beadIndex: -1,
  dragAngle: 0,
  dragX: 0,
  dragY: 0,
  startX: 0,
  startY: 0,
})

// 长按定时器 & 蒙层
const showOverlay = ref(false)
const overDeleteZone = ref(false)
let longPressTimer: ReturnType<typeof setTimeout> | null = null
let hasMoved = false
let animFrameId: number | null = null

// ===== 拖拽时视觉角度系统 =====
// 拖拽期间，非拖拽珠子的视觉角度（独立于 beadAngles 数据）
const displayAngles = ref<number[]>([])
// 拖拽期间非拖拽珠子的弹簧物理状态
let dragPhysics: BeadPhysics[] = []
let dragSpringActive = false
let dragSpringFrameId: number | null = null
// 当前拖拽珠子在剩余珠子中的目标插入位置
let targetInsertIndex = 0

// ===== 解析 CSS radial-gradient → Canvas 颜色 =====
function parseGradient(gradientStr: string): { inner: string; outer: string } {
  const match = gradientStr.match(/#\w{3,8}/g)
  if (match && match.length >= 2) {
    return { inner: match[0], outer: match[1] }
  }
  return { inner: '#D4A574', outer: '#8B5E3C' }
}

// ===== 角度工具 =====
function normalizeAngle(a: number): number {
  while (a < 0) a += Math.PI * 2
  while (a >= Math.PI * 2) a -= Math.PI * 2
  return a
}

// ===== 碰撞检测 =====
function getCanvasPos(e: PointerEvent): { x: number; y: number } {
  if (!canvasEl.value) return { x: 0, y: 0 }
  const rect = canvasEl.value.getBoundingClientRect()
  return {
    x: (e.clientX - rect.left) * dpr,
    y: (e.clientY - rect.top) * dpr,
  }
}

/** 根据珠子的独立角度计算坐标 */
function getBeadPos(index: number): { x: number; y: number } {
  if (drag.value.active && index === drag.value.beadIndex) {
    return { x: drag.value.dragX, y: drag.value.dragY }
  }
  // 拖拽期间优先使用 displayAngles
  const angles = drag.value.active && displayAngles.value.length > 0
    ? displayAngles.value : beadAngles.value
  const rad = angles[index] ?? START_ANGLE
  return {
    x: CX + currentRadius.value * Math.cos(rad),
    y: CY + currentRadius.value * Math.sin(rad),
  }
}

/**
 * 计算拖拽珠子在剩余 N-1 颗珠子中的插入位置（0 ~ n）
 * 算法：以固定锚点 START_ANGLE 建立稳定顺时针排序，
 *       找到 dragAngle 在该有序序列中的位置。
 *       支持：任意两颗之间、头部、尾部。
 */
function calcInsertIndex(dragAngle: number, _remainingIndices: number[]): number {
  const angles = drag.value.active && displayAngles.value.length > 0
    ? displayAngles.value : beadAngles.value

  const dragIdx = drag.value.beadIndex
  const beads = store.selectedBeads
  const remaining = beads.map((_, i) => i).filter(i => i !== dragIdx)
  const n = remaining.length
  if (n === 0) return 0

  // ★ 所有角度统一归一化到以 START_ANGLE=0 的坐标系中
  const sorted = remaining.map(i => normalizeAngle(angles[i] - START_ANGLE))
  sorted.sort((a, b) => a - b)
  const target = normalizeAngle(dragAngle - START_ANGLE)

  // ★ 二分查找：找到 target 在有序数组中的插入位置
  let lo = 0, hi = n
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (sorted[mid] < target) lo = mid + 1
    else hi = mid
  }
  // lo ∈ [0, n]，即合法的插入位置范围

  // ★ 处理圆环边界回绕：当二分结果落在首尾边界时，判断是否跨越了 0/2π 分界线
  if (n > 1) {
    if (lo === n) {
      const distToEnd = target - sorted[n - 1]
      const distWrapFront = (sorted[0] + Math.PI * 2) - target
      if (distWrapFront < distToEnd) return 0
    } else if (lo === 0) {
      const distToStart = sorted[0] - target
      const distWrapEnd = target + Math.PI * 2 - sorted[n - 1]
      if (distWrapEnd < distToStart) return n
    }
  }

  return lo
}

/**
 * 计算 N-1 颗非拖拽珠子在圆环上的均匀目标角度（含插入位置留空）
 * insertPos = 在哪里留空（0 = 最前面，即 START_ANGLE 方向）
 */
function calcRemainingTargetAngles(
  remainingIndices: number[],
  insertPos: number,
): number[] {
  const beads = store.selectedBeads
  const len = remainingIndices.length
  if (len === 0) return []

  const effectiveDpr = dpr || 1
  const R = currentRadius.value
  const arcs: number[] = []
  for (const i of remainingIndices) {
    const b = beads[i]
    const diam = (b.size ?? BEAD_FALLBACK_R) * 2 * effectiveDpr
    const safeRatio = Math.min(diam / (2 * R), 0.99)
    const beadArc = 2 * Math.asin(safeRatio)
    const gapArc = (BEAD_GAP_PX * 2 * effectiveDpr) / R
    arcs.push(beadArc + gapArc)
  }
  // 插入位置额外加一个空隙
  arcs.splice(insertPos, 0, (BEAD_GAP_PX * 4 * effectiveDpr) / R)

  let totalArc = arcs.reduce((s, a) => s + a, 0)
  const scale = totalArc > Math.PI * 2 ? (Math.PI * 2) / totalArc : 1

  const result: number[] = []
  let angle = START_ANGLE
  for (let i = 0; i <= len; i++) {
    if (i === insertPos) { angle += arcs[i] * scale; continue }  // 跳过空隙
    result.push(angle)
    angle += arcs[i] * scale
  }
  return result
}

const BEAD_FALLBACK_R = 16 // 兜底默认值

function hitTestBead(px: number, py: number): number {
  const beads = store.selectedBeads
  for (let i = 0; i < beads.length; i++) {
    const { x, y } = getBeadPos(i)
    const r = (beads[i].size ?? BEAD_FALLBACK_R) + 2
    const dist = Math.hypot(px - x, py - y)
    if (dist <= r) return i
  }
  return -1
}

/** 底部删除区判定（屏幕坐标） */
function isOverDeleteZone(screenX: number, screenY: number): boolean {
  const zoneHeight = 100
  return window.innerHeight - screenY <= zoneHeight
}

// ===== 绘制函数 =====
function draw() {
  const cv = canvasEl.value
  if (!cv) return
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, cv.width, cv.height)

  CX = cv.width / 2
  CY = cv.height / 2

  const beads = store.selectedBeads
  const total = beads.length

  const R = currentRadius.value

  // ---- 绳子 ----
  ctx.beginPath()
  ctx.arc(CX, CY, R, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(139,69,19,0.85)'
  ctx.lineWidth = 3.5 * dpr
  ctx.stroke()

  // 绳结装饰
  if (total > 0) {
    ctx.beginPath()
    ctx.arc(CX, CY - R, 5 * dpr, 0, Math.PI * 2)
    ctx.fillStyle = '#A0522D'
    ctx.fill()
    ctx.strokeStyle = '#6B3510'
    ctx.lineWidth = dpr
    ctx.stroke()
  }

  // ---- 珠子（使用独立角度） ----
  for (let i = 0; i < total; i++) {
    // 跳过正在拖拽的珠子（稍后单独绘制在最上层）
    if (drag.value.active && i === drag.value.beadIndex) continue
    let x: number, y: number
    if (springActive && physics[i]) {
      // 弹簧动画中：使用物理坐标
      x = physics[i].x
      y = physics[i].y
    } else {
      ({ x, y } = getBeadPos(i))
    }
    drawSingleBead(ctx, beads[i], x, y, false)
  }

  // 拖拽中的珠子（放大，最上层）— 使用自由坐标
  if (drag.value.active && drag.value.beadIndex >= 0) {
    const bx = drag.value.dragX
    const by = drag.value.dragY
    drawSingleBead(ctx, beads[drag.value.beadIndex], bx, by, true)
  }
}

function drawSingleBead(ctx: CanvasRenderingContext2D, bead: Bead, x: number, y: number, dragging: boolean) {
  const scale = dragging ? 1.15 : 1
  const baseSize = bead.size ?? BEAD_FALLBACK_R
  const r = baseSize * dpr * scale
  const { inner, outer } = parseGradient(bead.gradient)

  // 珠子本体 - 径向渐变模拟立体感（实心，不透明）
  const grad = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.05, x, y, r)
  grad.addColorStop(0, lighten(inner, 35))
  grad.addColorStop(0.5, inner)
  grad.addColorStop(1, outer)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = grad
  ctx.fill()

  // 实心描边增强立体感，防止透明感
  ctx.strokeStyle = darken(outer, 15)
  ctx.lineWidth = Math.max(0.8, 0.6 * dpr)
  ctx.stroke()

  // 高光（降低透明度）
  ctx.globalAlpha = 0.25
  ctx.beginPath()
  ctx.arc(x - r * 0.28, y - r * 0.28, r * 0.20, 0, Math.PI * 2)
  ctx.fillStyle = '#FFFFFF'
  ctx.fill()
  ctx.globalAlpha = 1

  // 拖拽时外发光
  if (dragging) {
    ctx.beginPath()
    ctx.arc(x, y, r + 3 * dpr, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(245,158,11,0.7)'
    ctx.lineWidth = 2.5 * dpr
    ctx.stroke()
  }
}

function lighten(hex: string, percent: number): string {
  let c = hex.replace('#', '')
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
  const num = parseInt(c, 16)
  const r = Math.min(255, ((num >> 16) & 0xff) + Math.round(2.55 * percent))
  const g = Math.min(255, ((num >> 8) & 0xff) + Math.round(2.55 * percent))
  const b = Math.min(255, (num & 0xff) + Math.round(2.55 * percent))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

function darken(hex: string, percent: number): string {
  let c = hex.replace('#', '')
  if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2]
  const num = parseInt(c, 16)
  const r = Math.max(0, ((num >> 16) & 0xff) - Math.round(2.55 * percent))
  const g = Math.max(0, ((num >> 8) & 0xff) - Math.round(2.55 * percent))
  const b = Math.max(0, (num & 0xff) - Math.round(2.55 * percent))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

// ===== 交互事件 =====
function onPointerDown(e: PointerEvent) {
  if (!(e.target instanceof HTMLCanvasElement)) return
  ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)

  const { x, y } = getCanvasPos(e)
  const idx = hitTestBead(x, y)
  if (idx < 0) return

  drag.value.startX = e.clientX
  drag.value.startY = e.clientY
  hasMoved = false

  longPressTimer = setTimeout(() => {
    if (hasMoved) return
    // ★ 终止正在运行的弹簧动画，避免 draw() 读到旧 physics 数据导致跳动
    if (springActive) {
      springActive = false
      if (springAnimFrameId != null) {
        cancelAnimationFrame(springAnimFrameId)
        springAnimFrameId = null
      }
      physics = []
    }

    // 先算坐标，再设 active，避免 getBeadPos 读到脏数据
    const rad = beadAngles.value[idx] ?? START_ANGLE
    const initX = CX + currentRadius.value * Math.cos(rad)
    const initY = CY + currentRadius.value * Math.sin(rad)

    // ★ 初始化拖拽视觉状态：其他珠子开始填补空位
    initDragState(idx)

    // 进入拖拽模式
    drag.value.active = true
    drag.value.beadIndex = idx
    drag.value.dragAngle = rad
    drag.value.dragX = initX
    drag.value.dragY = initY
    showOverlay.value = true

    // 启动拖拽弹簧动画（其他珠子平滑填补间隙）
    startDragSpring()
    // 启动绘制循环
    startAnimLoop()
  }, LONG_PRESS_MS)
}

function onPointerMove(e: PointerEvent) {
  const dx = e.clientX - drag.value.startX
  const dy = e.clientY - drag.value.startY
  if (Math.hypot(dx, dy) > MOVE_THRESHOLD) {
    hasMoved = true
    if (longPressTimer) {
      clearTimeout(longPressTimer)
      longPressTimer = null
    }
  }

  if (!drag.value.active) return

  const { x, y } = getCanvasPos(e)
  // 自由移动：跟随手指
  drag.value.dragX = x
  drag.value.dragY = y
  // 同时记录圆环角度（松手后用于计算目标位置）
  const newAngle = Math.atan2(y - CY, x - CX)
  drag.value.dragAngle = newAngle

  // ★ 更新拖拽目标：检测插入位置变化，触发其他珠子让开
  updateDragTargets(newAngle)

  overDeleteZone.value = isOverDeleteZone(e.screenX || e.clientX, e.screenY || e.clientY)
}

/**
 * 使用显式指定的起始位置启动弹簧动画。
 * key 为 bead.id（字符串），不依赖数组索引——因为 insertBeadAtTarget 会重排数组导致索引失效。
 */
function startSpringAnimationFromPositions(
  targetAngles: number[],
  initialPositions: Map<string, { x: number; y: number }>,
) {
  const beads = store.selectedBeads
  const R = currentRadius.value
  physics = beads.map((_, i) => {
    // 通过 bead 的唯一 id 查找真实物理位置
    const pos = initialPositions.get(beads[i].id)
    // 有记录的起始位置就用它（真实物理坐标）；否则回退到目标位置（无跳动）
    const startX = pos?.x ?? (CX + R * Math.cos(targetAngles[i]))
    const startY = pos?.y ?? (CY + R * Math.sin(targetAngles[i]))
    return {
      x: startX,
      y: startY,
      vx: 0, vy: 0,
      targetX: CX + R * Math.cos(targetAngles[i]),
      targetY: CY + R * Math.sin(targetAngles[i]),
    }
  })
  beadAngles.value = [...targetAngles]
  if (!springActive) {
    springActive = true
    runSpringLoop()
  }
}

function onPointerUp(e: PointerEvent) {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }

  // 短按 → 移除珠子
  if (!hasMoved && !drag.value.active) {
    const { x, y } = getCanvasPos(e)
    const idx = hitTestBead(x, y)
    if (idx >= 0) {
      store.removeBead(idx)
    }
  }

  // 拖拽结束 → 保存真实位置 → 停止动画循环 → 插入到目标位置 → 弹簧过渡
  if (drag.value.active) {
    const dragIdx = drag.value.beadIndex
    const beads = store.selectedBeads

    // ★ 关键修复1：在清理任何状态之前，用 bead.id（非数组索引）保存每颗珠子的真实物理位置
    //    索引在 insertBeadAtTarget 数组重排后会变，但 id 永远不变
    const allPositions: Map<string, { x: number; y: number }> = new Map()
    if (dragPhysics.length > 0) {
      // 有拖拽物理数据 → 取最终帧坐标（最精确）
      const remaining = beads.map((_, i) => i).filter(i => i !== dragIdx)
      for (let i = 0; i < remaining.length; i++) {
        allPositions.set(beads[remaining[i]].id, { x: dragPhysics[i].x, y: dragPhysics[i].y })
      }
    } else {
      // 边界情况：从 displayAngles 反算
      for (let i = 0; i < beads.length; i++) {
        if (i === dragIdx) continue
        const rad = displayAngles.value[i] ?? beadAngles.value[i] ?? START_ANGLE
        allPositions.set(beads[i].id, {
          x: CX + currentRadius.value * Math.cos(rad),
          y: CY + currentRadius.value * Math.sin(rad),
        })
      }
    }
    // 拖拽珠子自身位置
    allPositions.set(beads[dragIdx].id, { x: drag.value.dragX, y: drag.value.dragY })

    // ★ 关键修复2：先停掉 animLoop，防止与后续 springLoop 双循环冲突
    stopAnimLoop()

    // 现在安全地清理拖拽状态
    stopDragSpring()
    displayAngles.value = []

    if (overDeleteZone.value) {
      store.removeBead(dragIdx)
      resetDragUI()
    } else {
      if (dragIdx >= 0 && dragIdx < beadAngles.value.length) {
        // 数组重排
        insertBeadAtTarget(dragIdx, targetInsertIndex)
        // 计算新的均匀分布目标角度
        syncBeadAngles()
        // ★ 关键修复3：用真实物理位置作为弹簧起点（而非 getBeadPos 读脏数据）
        startSpringAnimationFromPositions(beadAngles.value, allPositions)
      }
      // 仅清理拖拽 UI 状态（保留弹簧运行）
      resetDragUI()
    }
  }

  if (e.target instanceof HTMLCanvasElement) {
    ;(e.target as HTMLCanvasElement).releasePointerCapture(e.pointerId)
  }
}

/** 仅清理拖拽相关的 UI 状态，不触碰动画系统 */
function resetDragUI() {
  drag.value.active = false
  drag.value.beadIndex = -1
  showOverlay.value = false
  overDeleteZone.value = false
}

function onPointerCancel() {
  if (longPressTimer) {
    clearTimeout(longPressTimer)
    longPressTimer = null
  }
  if (drag.value.active) {
    endDrag()
  }
}

// ===== 弹簧动画系统（松手后使用） =====

/** 每颗珠子的物理状态 */
interface BeadPhysics {
  x: number          // 当前 x（物理像素）
  y: number          // 当前 y
  vx: number         // 速度 x
  vy: number         // 速度 y
  targetX: number    // 目标 x（圆环上的位置）
  targetY: number    // 目标 y
}

const SPRING_K = 0.12        // 弹性系数（越大越硬）
const SPRING_DAMPING = 0.75  // 阻尼（越小摩擦大，收敛快）
let physics: BeadPhysics[] = []
let springActive = false
let springAnimFrameId: number | null = null

/** 启动重排弹簧动画 */
function startSpringAnimation(targetAngles: number[]) {
  const beads = store.selectedBeads
  const R = currentRadius.value
  physics = beads.map((_, i) => {
    const { x, y } = getBeadPos(i)
    return {
      x, y,
      vx: 0, vy: 0,
      targetX: CX + R * Math.cos(targetAngles[i]),
      targetY: CY + R * Math.sin(targetAngles[i]),
    }
  })
  beadAngles.value = [...targetAngles]
  if (!springActive) {
    springActive = true
    runSpringLoop()
  }
}

/** 弹簧物理循环 */
function runSpringLoop() {
  let moving = false
  for (const p of physics) {
    const ax = (p.targetX - p.x) * SPRING_K
    const ay = (p.targetY - p.y) * SPRING_K
    p.vx = (p.vx + ax) * SPRING_DAMPING
    p.vy = (p.vy + ay) * SPRING_DAMPING
    p.x += p.vx
    p.y += p.vy
    if (Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1 ||
        Math.abs(p.x - p.targetX) > 0.3 || Math.abs(p.y - p.targetY) > 0.3) {
      moving = true
    }
  }

  drawFromPhysics()
  if (moving) {
    springAnimFrameId = requestAnimationFrame(runSpringLoop)
  } else {
    springActive = false
    springAnimFrameId = null
    draw()
  }
}

/** 弹簧动画专用绘制函数（强制从 physics 读坐标） */
function drawFromPhysics() {
  const cv = canvasEl.value
  if (!cv) return
  const ctx = cv.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, cv.width, cv.height)

  CX = cv.width / 2
  CY = cv.height / 2

  const beads = store.selectedBeads
  const total = beads.length

  const R = currentRadius.value

  // ---- 绳子 ----
  ctx.beginPath()
  ctx.arc(CX, CY, R, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(139,69,19,0.85)'
  ctx.lineWidth = 3.5 * dpr
  ctx.stroke()

  // 绳结装饰
  if (total > 0) {
    ctx.beginPath()
    ctx.arc(CX, CY - R, 5 * dpr, 0, Math.PI * 2)
    ctx.fillStyle = '#A0522D'
    ctx.fill()
    ctx.strokeStyle = '#6B3510'
    ctx.lineWidth = dpr
    ctx.stroke()
  }

  // ---- 珠子（从 physics 数组读取物理坐标） ----
  for (let i = 0; i < total; i++) {
    if (!physics[i]) continue
    drawSingleBead(ctx, beads[i], physics[i].x, physics[i].y, false)
  }
}

// ===== 拖拽期间弹簧动画系统 =====

const DRAG_SPRING_K = 0.15       // 拖拽时弹簧弹性系数（更快响应）
const DRAG_SPRING_DAMPING = 0.70 // 拖拽时阻尼

/** 初始化拖拽时的 displayAngles 和 dragPhysics */
function initDragState(dragIdx: number) {
  const beads = store.selectedBeads
  displayAngles.value = [...beadAngles.value]

  const remaining = beads.map((_, i) => i).filter(i => i !== dragIdx)
  targetInsertIndex = calcInsertIndex(beadAngles.value[dragIdx] ?? START_ANGLE, remaining)

  const R = currentRadius.value
  const targetAngles = calcRemainingTargetAngles(remaining, targetInsertIndex)

  dragPhysics = remaining.map((ri, ai) => {
    const rad = beadAngles.value[ri] ?? START_ANGLE
    return {
      x: CX + R * Math.cos(rad),
      y: CY + R * Math.sin(rad),
      vx: 0, vy: 0,
      targetX: CX + R * Math.cos(targetAngles[ai]),
      targetY: CY + R * Math.sin(targetAngles[ai]),
    }
  })

  for (let i = 0; i < remaining.length; i++) {
    displayAngles.value[remaining[i]] = targetAngles[i]
  }
}

/** 更新拖拽时的目标位置（手指移动时调用，检测插入位置变化触发让开） */
function updateDragTargets(dragAngle: number) {
  const dragIdx = drag.value.beadIndex
  if (dragIdx < 0) return

  const beads = store.selectedBeads
  const remaining = beads.map((_, i) => i).filter(i => i !== dragIdx)
  const newInsertPos = calcInsertIndex(dragAngle, remaining)

  if (newInsertPos === targetInsertIndex) return
  targetInsertIndex = newInsertPos

  const R = currentRadius.value
  const targetAngles = calcRemainingTargetAngles(remaining, targetInsertIndex)

  for (let i = 0; i < remaining.length; i++) {
    dragPhysics[i].targetX = CX + R * Math.cos(targetAngles[i])
    dragPhysics[i].targetY = CY + R * Math.sin(targetAngles[i])
    displayAngles.value[remaining[i]] = targetAngles[i]
  }
  // 确保弹簧循环在运行
  startDragSpring()
}

/** 拖拽期间弹簧循环 */
function runDragSpringLoop() {
  let moving = false
  for (const p of dragPhysics) {
    const ax = (p.targetX - p.x) * DRAG_SPRING_K
    const ay = (p.targetY - p.y) * DRAG_SPRING_K
    p.vx = (p.vx + ax) * DRAG_SPRING_DAMPING
    p.vy = (p.vy + ay) * DRAG_SPRING_DAMPING
    p.x += p.vx
    p.y += p.vy
    if (Math.abs(p.vx) > 0.1 || Math.abs(p.vy) > 0.1 ||
        Math.abs(p.x - p.targetX) > 0.3 || Math.abs(p.y - p.targetY) > 0.3) {
      moving = true
    }
  }

  // 物理坐标 → displayAngles 反算
  const dragIdx = drag.value.beadIndex
  const beads = store.selectedBeads
  const remaining = beads.map((_, i) => i).filter(i => i !== dragIdx)
  for (let i = 0; i < remaining.length; i++) {
    displayAngles.value[remaining[i]] = Math.atan2(
      dragPhysics[i].y - CY, dragPhysics[i].x - CX,
    )
  }

  draw()

  if (moving && drag.value.active) {
    dragSpringFrameId = requestAnimationFrame(runDragSpringLoop)
  } else {
    dragSpringActive = false
    dragSpringFrameId = null
  }
}

/** 启动拖拽弹簧 */
function startDragSpring() {
  if (!dragSpringActive && drag.value.active) {
    dragSpringActive = true
    runDragSpringLoop()
  }
}

/** 停止并清理拖拽弹簧 */
function stopDragSpring() {
  if (dragSpringFrameId != null) {
    cancelAnimationFrame(dragSpringFrameId)
    dragSpringFrameId = null
  }
  dragSpringActive = false
  dragPhysics = []
}

function endDrag() {
  // 清理拖拽 UI 状态
  resetDragUI()
  // 清理拖拽动画状态（stopAnimLoop / stopDragSpring / displayAngles 由调用方按需处理）
}

function startAnimLoop() {
  const loop = () => {
    draw()
    animFrameId = requestAnimationFrame(loop)
  }
  animFrameId = requestAnimationFrame(loop)
}

function stopAnimLoop() {
  if (animFrameId != null) {
    cancelAnimationFrame(animFrameId)
    animFrameId = null
  }
}

// ===== 保存图片 =====
function saveImage() {
  const cv = canvasEl.value
  if (!cv) return
  const link = document.createElement('a')
  link.download = `手串定制_${Date.now()}.png`
  link.href = cv.toDataURL('image/png')
  link.click()
}

// ===== 生命周期 =====
onMounted(async () => {
  await nextTick()
  syncBeadAngles()  // 同步已有珠子的角度
  const cv = canvasEl.value
  if (!cv) return
  dpr = window.devicePixelRatio || 1
  cv.width = SIZE * dpr
  cv.height = SIZE * dpr
  cv.style.width = `${SIZE}px`
  cv.style.height = `${SIZE}px`
  CX = cv.width / 2
  CY = cv.height / 2
  draw()
})

watch(
  () => store.selectedBeads,
  () => {
    syncBeadAngles()
    if (!drag.value.active) draw()
  },
  { deep: true },
)
</script>

<template>
  <div class="bracelet-canvas">
    <!-- Canvas 区域 -->
    <div class="canvas-wrapper">
      <canvas
        ref="canvasEl"
        class="ring-canvas"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
      />
      <!-- 右上角数量角标 -->
      <div class="bead-count-badge">
        {{ store.selectedBeads.length }}<span class="badge-sep">/</span><span class="badge-max">15</span>
      </div>
    </div>

    <!-- 操作按钮栏 -->
    <div class="action-bar">
      <button class="btn-reset" @click="store.clearBeads()">清空重置</button>
      <button class="btn-save" @click="saveImage">💾 保存图片</button>
    </div>

    <!-- 提示文字 -->
    <p class="interaction-hint">长按珠子可拖动调整位置 · 点击可移除</p>
  </div>

  <!-- 拖拽蒙层 & 删除区域 —— Teleport 到浏览器视口底部 -->
  <Teleport to="body">
    <Transition name="fade-up">
      <div v-if="showOverlay" class="bottom-drag-overlay" />
    </Transition>

    <Transition name="slide-up">
      <div
        v-if="showOverlay"
        class="bottom-delete-zone"
        :class="{ active: overDeleteZone }"
        role="button"
        tabindex="-1"
        aria-label="拖到此处删除珠子"
      >
        <span class="delete-icon">🗑️</span>
        <span class="delete-hint">松手移除</span>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.bracelet-canvas {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 16px 10px;

  .canvas-wrapper {
    position: relative;
  }

  /* 右上角数量角标 */
  .bead-count-badge {
    position: absolute;
    top: 10px;
    right: 12px;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    font-size: 13px;
    font-weight: 700;
    color: #7C2D12;
    letter-spacing: 0.2px;
    box-shadow: 0 1px 6px rgba(124, 45, 18, 0.1);
    line-height: 1;

    .badge-sep {
      margin: 0 1px;
      color: #B0917A;
      font-weight: 400;
    }
    .badge-max {
      color: #B0917A;
      font-weight: 500;
    }
  }

  .ring-canvas {
    border-radius: 24px;
    cursor: pointer;
    touch-action: none;
    background: transparent;
    box-shadow:
      0 8px 32px rgba(124, 45, 18, 0.08),
      0 2px 8px rgba(0, 0, 0, 0.04);
    transition: box-shadow 0.3s ease;

    &:hover {
      box-shadow:
        0 12px 40px rgba(124, 45, 18, 0.13),
        0 4px 12px rgba(0, 0, 0, 0.06);
    }
  }

  /* ---- 操作按钮栏 ---- */
  .action-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    margin-top: 14px;
  }

  .btn-reset,
  .btn-save {
    padding: 7px 18px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.3px;
    cursor: pointer;
    transition: all 0.2s ease;
    border: none;
  }

  .btn-reset {
    color: #fff;
    background: rgba(220, 38, 38, 0.88);
    &:hover { background: rgba(220, 38, 38, 1); transform: translateY(-1px); }
  }

  .btn-save {
    color: #7C2D12;
    background: rgba(124, 45, 18, 0.08);
    &:hover { background: rgba(124, 45, 18, 0.15); transform: translateY(-1px); }
  }

  .interaction-hint {
    margin: 10px 0 0;
    font-size: 11.5px;
    color: #B0917A;
    text-align: center;
    letter-spacing: 0.3px;
  }
}
</style>

<!-- 底部蒙层样式（非 scoped，因为 Teleport 到 body 了） -->
<style lang="scss">
/* ---- 底部拖拽蒙层 ---- */
.bottom-drag-overlay {
  position: fixed;
  inset: auto 0 0 0;
  height: 120px;
  background: linear-gradient(to top, rgba(69, 10, 10, 0.35), transparent);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  z-index: 9998;
  pointer-events: none;
}

/* ---- 底部删除区域（胶囊横条） ---- */
.bottom-delete-zone {
  position: fixed;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 28px;
  border-radius: 999px;
  background: rgba(254, 202, 202, 0.65);
  border: 2px dashed rgba(220, 38, 38, 0.4);
  z-index: 9999;
  pointer-events: none;
  transition: all 0.22s ease;

  &.active {
    background: rgba(252, 165, 165, 0.9);
    border-color: rgba(220, 38, 38, 0.75);
    box-shadow: 0 0 24px rgba(220, 38, 38, 0.35);
    transform: translateX(-50%) scale(1.08);

    .delete-icon {
      transform: scale(1.2);
    }

    .delete-hint {
      color: #991b1b;
      font-weight: 600;
    }
  }

  .delete-icon {
    font-size: 22px;
    line-height: 1;
    transition: transform 0.2s ease;
  }

  .delete-hint {
    font-size: 12px;
    color: #DC2626;
    font-weight: 500;
    letter-spacing: 0.5px;
    white-space: nowrap;
    transition: all 0.2s ease;
  }
}

/* ---- 过渡动画 ---- */

/* 蒙层 fade-up */
.fade-up-enter-active {
  transition: opacity 0.25s ease;
}
.fade-up-leave-active {
  transition: opacity 0.18s ease;
}
.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
}

/* 删除区 slide-up */
.slide-up-enter-active {
  transition: all 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.slide-up-leave-active {
  transition: all 0.16s ease-in;
}
.slide-up-enter-from {
  opacity: 0;
  transform: translateX(-50%) translateY(24px) scale(0.85);
}
.slide-up-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(12px) scale(0.92);
}
</style>
