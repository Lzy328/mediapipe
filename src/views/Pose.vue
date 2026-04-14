<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createPoseLandmarker } from '@/utils/poseLandmarker'
import type { PoseLandmarkerResult } from '@mediapipe/tasks-vision'

const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()

const isRunning = ref(false)
const poseCount = ref(0)
const fps = ref(0)
const statusMsg = ref('点击下方按钮启动摄像头')
const detectorReady = ref(false)

let poseLandmarker: Awaited<ReturnType<typeof createPoseLandmarker>> | null = null
let animFrameId = 0
let lastTime = performance.now()
let frameCount = 0

onMounted(async () => {
  try {
    poseLandmarker = await createPoseLandmarker()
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
    statusMsg.value = '正在追踪...'
    detectLoop()
  } catch {
    statusMsg.value = '无法访问摄像头'
  }
}

function stopDetection() {
  isRunning.value = false
  cancelAnimationFrame(animFrameId)
  if (videoRef.value?.srcObject) {
    videoRef.value.srcObject.getTracks().forEach((t) => t.stop())
    videoRef.value.srcObject = null
  }
  canvasRef.value?.getContext('2d')?.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  statusMsg.value = '已停止'
  poseCount.value = 0
}

function detectLoop() {
  if (!isRunning.value || !videoRef.value || !canvasRef.value || !poseLandmarker) return
  const now = performance.now()
  const results: PoseLandmarkerResult = poseLandmarker.detectForVideo(videoRef.value, now)

  frameCount++
  if (now - lastTime >= 1000) { fps.value = frameCount; frameCount = 0; lastTime = now }

  drawResults(results)
  poseCount.value = results.landmarks.length
  animFrameId = requestAnimationFrame(detectLoop)
}

function drawResults(results: PoseLandmarkerResult) {
  const canvas = canvasRef.value!
  const ctx = canvas.getContext('2d')!
  const vw = videoRef.value!.videoWidth
  const vh = videoRef.value!.videoHeight
  canvas.width = vw
  canvas.height = vh
  ctx.clearRect(0, 0, vw, vh)

  const POSE_CONNECTIONS = [
    [0,1],[0,2],[1,3],[2,4],           // face
    [5,6],[5,7],[7,9],[6,8],[8,10],   // arms
    [5,11],[6,12],[11,12],            // torso
    [11,13],[13,15],[12,14],[14,16],  // legs
    [11,23],[12,24],[23,24],         // hip
    [23,25],[25,27],[24,26],[26,28], // lower legs
    [27,29],[27,31],[28,30],[28,32], // feet
    [9,10],[15,16],[11,23],[12,24],  // cross
  ]

  for (let p = 0; p < results.landmarks.length; p++) {
    const lms = results.landmarks[p]
    ctx.strokeStyle = '#10B981'
    ctx.lineWidth = 2.5
    ctx.shadowColor = '#10B981'
    ctx.shadowBlur = 8

    for (const [a, b] of POSE_CONNECTIONS) {
      if (lms[a]?.visibility > 0.5 && lms[b]?.visibility > 0.5) {
        ctx.beginPath()
        ctx.moveTo(lms[a].x * vw, lms[a].y * vh)
        ctx.lineTo(lms[b].x * vw, lms[b].y * vh)
        ctx.stroke()
      }
    }
    ctx.shadowBlur = 0

    for (let i = 0; i < lms.length; i++) {
      const lm = lms[i]
      if ((lm.visibility ?? 0) < 0.5) continue
      const radius = [0, 7, 8, 11, 12, 9, 10, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].includes(i) ? 5 : 4
      ctx.beginPath()
      ctx.arc(lm.x * vw, lm.y * vh, radius, 0, Math.PI * 2)
      const colors: Record<number, string> = { 0:'#FF6384', 1:'#FF6384', 2:'#FF6384', 3:'#FF6384', 4:'#FF6384', 5:'#36A2EB', 6:'#36A2EB' }
      ctx.fillStyle = colors[i] || '#10B981'
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 1.2
      ctx.stroke()
    }
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h2>姿态估计</h2>
        <p>33 个身体关键点的实时人体姿态追踪与可视化</p>
      </div>
      <div class="stats-row">
        <div class="stat-pill"><span class="stat-label">人数</span><strong>{{ poseCount }}</strong></div>
        <div class="stat-pill"><span class="stat-label">FPS</span><strong>{{ fps }}</strong></div>
      </div>
    </header>

    <div class="viewport">
      <div class="video-wrapper">
        <video ref="videoRef" autoplay playsinline muted style="display:none" />
        <canvas ref="canvasRef" class="detection-canvas" />
        <div v-if="!isRunning" class="overlay-hint">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="5" r="3"/><line x1="12" y1="22" x2="12" y2="8"/><path d="M5 12H2a10 10 0 0020 0h-3"/></svg>
          <p>{{ statusMsg }}</p>
        </div>
      </div>

      <div class="controls">
        <button v-if="!isRunning" class="btn-start" :disabled="!detectorReady" @click="startDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          启动追踪
        </button>
        <button v-else class="btn-stop" @click="stopDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          停止追踪
        </button>
        <span class="model-tag">Pose Landmarker</span>
      </div>
    </div>

    <div class="info-cards">
      <div class="icard"><h4>关键点分布</h4><p>面部 10 点 + 手臂 14 点 + 躯干 4 点 + 腿部 20 点 = 共 33 个关键点</p></div>
      <div class="icard"><h4>模型参数</h4><ul><li>Pose Landmark Heavy 模型</li><li>最多 2 人同时检测</li><li>GPU / WebGL 推理加速</li></ul></div>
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

.viewport { @include viewport-base; }
.controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;

  .btn-start {
    @include btn-base;
    background: linear-gradient(135deg, $accent-green, $accent-green-dark);
    color: #fff;
    &:hover:not(:disabled) { box-shadow: 0 6px 20px rgba($accent-green, 0.35); transform: translateY(-1px); }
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
    background: rgba($accent-green, 0.08);
    color: $accent-green-dark;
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
        background: $accent-green;
      }
    }
  }
}

@media (max-width: $breakpoint-md) {
  .page-header { flex-direction: column; }
  .info-cards { grid-template-columns: 1fr; }
}
</style>
