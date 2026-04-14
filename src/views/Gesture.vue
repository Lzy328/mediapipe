<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createGestureRecognizer } from '@/utils/gestureRecognizer'
import type { GestureRecognizerResult } from '@mediapipe/tasks-vision'

const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()

const isRunning = ref(false)
const gestures = ref<string[]>([])
const handCount = ref(0)
const fps = ref(0)
const statusMsg = ref('点击下方按钮启动摄像头')
const detectorReady = ref(false)

let gestureRecognizer: Awaited<ReturnType<typeof createGestureRecognizer>> | null = null
let animFrameId = 0
let lastTime = performance.now()
let frameCount = 0

onMounted(async () => {
  try {
    gestureRecognizer = await createGestureRecognizer()
    detectorReady.value = true
    statusMsg.value = '模型加载完成，准备就绪'
  } catch {
    statusMsg.value = '模型加载失败，请检查网络连接'
  }
})

onBeforeUnmount(() => stopDetection())

async function startDetection() {
  if (!videoRef.value || !canvasRef.value || !detectorReady.value) return
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 1280, height: 720 },
    })
    videoRef.value.srcObject = stream
    await videoRef.value.play()
    canvasRef.value.width = videoRef.value.videoWidth || 1280
    canvasRef.value.height = videoRef.value.videoHeight || 720
    isRunning.value = true
    statusMsg.value = '正在识别...'
    detectLoop()
  } catch {
    statusMsg.value = '无法访问摄像头'
  }
}

function stopDetection() {
  isRunning.value = false
  cancelAnimationFrame(animFrameId)
  const video = videoRef.value
  if (video?.srcObject) {
    video.srcObject.getTracks().forEach((t) => t.stop())
    video.srcObject = null
  }
  const ctx = canvasRef.value?.getContext('2d')
  ctx?.clearRect(0, 0, canvasRef.value!.width, canvasRef.value!.height)
  statusMsg.value = '已停止'
  gestures.value = []
  handCount.value = 0
}

function detectLoop() {
  if (!isRunning.value || !videoRef.value || !canvasRef.value || !gestureRecognizer) return

  const now = performance.now()
  const results: GestureRecognizerResult = gestureRecognizer.recognizeForVideo(videoRef.value, now)

  frameCount++
  if (now - lastTime >= 1000) {
    fps.value = frameCount
    frameCount = 0
    lastTime = now
  }

  drawResults(results)
  const gs: string[] = []
  for (const g of results.gestures) {
    for (const cat of g) {
      if (!gs.includes(cat.categoryName)) gs.push(cat.categoryName)
    }
  }
  gestures.value = gs.length ? gs : ['未识别']
  handCount.value = results.landmarks.length

  animFrameId = requestAnimationFrame(detectLoop)
}

function drawResults(results: GestureRecognizerResult) {
  const canvas = canvasRef.value!
  const ctx = canvas.getContext('2d')!
  const vw = videoRef.value!.videoWidth
  const vh = videoRef.value!.videoHeight
  canvas.width = vw
  canvas.height = vh
  ctx.clearRect(0, 0, vw, vh)

  // Draw connections
  const connections = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17],
  ]

  for (let h = 0; h < results.landmarks.length; h++) {
    const landmarks = results.landmarks[h]
    ctx.strokeStyle = '#F59E0B'
    ctx.lineWidth = 2.5
    ctx.shadowColor = '#F59E0B'
    ctx.shadowBlur = 8

    for (const [a, b] of connections) {
      ctx.beginPath()
      ctx.moveTo(landmarks[a].x * vw, landmarks[a].y * vh)
      ctx.lineTo(landmarks[b].x * vw, landmarks[b].y * vh)
      ctx.stroke()
    }
    ctx.shadowBlur = 0

    for (const lm of landmarks) {
      ctx.beginPath()
      ctx.arc(lm.x * vw, lm.y * vh, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#fff'
      ctx.fill()
      ctx.strokeStyle = '#F59E0B'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h2>手势识别</h2>
        <p>实时追踪手部关键点并识别常见手势</p>
      </div>
      <div class="stats-row">
        <div class="stat-pill"><span class="stat-label">手数</span><strong>{{ handCount }}</strong></div>
        <div class="stat-pill"><span class="stat-label">FPS</span><strong>{{ fps }}</strong></div>
      </div>
    </header>

    <div class="viewport">
      <div class="video-wrapper">
        <video ref="videoRef" autoplay playsinline muted style="display:none" />
        <canvas ref="canvasRef" class="detection-canvas" />
        <div v-if="!isRunning" class="overlay-hint">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M18 11V6a2 2 0 00-2-2 2 2 0 00-2 2v1M14 10V4a2 2 0 00-2-2 2 2 0 00-2 2v2M10 10V6a2 2 0 00-2-2 2 2 0 00-2 2v8a8 8 0 0016 0v-3M8 13a2 2 0 01-2-2"/></svg>
          <p>{{ statusMsg }}</p>
        </div>
        <div v-if="isRunning && gestures.length" class="gesture-overlay">
          <span v-for="(g, i) in gestures" :key="i" class="gesture-badge">{{ g }}</span>
        </div>
      </div>

      <div class="controls">
        <button v-if="!isRunning" class="btn-start" :disabled="!detectorReady" @click="startDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          启动识别
        </button>
        <button v-else class="btn-stop" @click="stopDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          停止识别
        </button>
        <span class="model-tag">GestureRecognizer</span>
      </div>
    </div>

    <div class="info-cards">
      <div class="icard"><h4>支持的手势</h4><p>Thumb_Up, Thumb_Down, Open_Palm, Victory, Pointing_Up, Closed_Fist 等多种手势</p></div>
      <div class="icard"><h4>技术参数</h4><ul><li>21 个手部关键点/每只手</li><li>最多同时检测 2 只手</li><li>GPU 加速推理</li></ul></div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.page { max-width: 1100px; margin: 0 auto; }
.page-header { @include page-header; }
.stats-row {
  .stat-pill { @include stat-pill;
    .stat-label { color: $text-muted; }
    strong { color: $text-primary; font-size: 16px; font-family: $font-mono; }
  }
}

.viewport {
  @include viewport-base;

  .gesture-overlay {
    position: absolute;
    top: 14px; left: 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    z-index: 5;
  }

  .gesture-badge {
    padding: 7px 16px;
    border-radius: 10px;
    background: rgba($accent-amber, 0.9);
    color: #fff;
    font-size: 14px;
    font-weight: 700;
    font-family: $font-display;
    box-shadow: 0 4px 15px rgba($accent-amber, 0.35);
  }
}

.controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;

  .btn-start {
    @include btn-base;
    background: linear-gradient(135deg, $accent-amber, $accent-amber-dark);
    color: #fff;
    &:hover:not(:disabled) { box-shadow: 0 6px 20px rgba($accent-amber, 0.35); transform: translateY(-1px); }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }
  .btn-stop {
    @include btn-base;
    background: linear-gradient(135deg, $accent-red, $accent-red-dark);
    color: #fff;
    &:hover { box-shadow: 0 6px 20px rgba($accent-red, 0.35); }
  }
  .model-tag {
    padding: 6px 14px;
    border-radius: $radius-sm;
    font-size: 12px;
    font-weight: 600;
    font-family: $font-mono;
    background: rgba($accent-amber, 0.08);
    color: $accent-amber-dark;
  }
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;

  .icard {
    @include card-base;
    h4 { @include font-heading(15px); margin-bottom: 10px; }
    p { font-size: 13px; color: $text-secondary; line-height: 1.6; }
    ul { list-style: none; padding: 0; margin: 0; }
    li {
      font-size: 13px;
      color: $text-secondary;
      padding: 5px 0;
      padding-left: 18px;
      position: relative;
      &::before {
        content: '';
        position: absolute;
        left: 0; top: 13px;
        width: 6px; height: 6px;
        border-radius: 50%;
        background: $accent-amber;
      }
    }
  }
}

@media (max-width: $breakpoint-md) {
  .page-header { flex-direction: column; }
  .info-cards { grid-template-columns: 1fr; }
}
</style>
