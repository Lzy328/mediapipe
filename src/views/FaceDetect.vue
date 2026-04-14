<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { createFaceDetector } from '@/utils/faceDetector'
import type { FaceDetectorResult } from '@mediapipe/tasks-vision'

const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()

const isRunning = ref(false)
const faceCount = ref(0)
const fps = ref(0)
const statusMsg = ref('点击下方按钮启动摄像头')
const detectorReady = ref(false)

let faceDetector: Awaited<ReturnType<typeof createFaceDetector>> | null = null
let animFrameId = 0
let lastTime = performance.now()
let frameCount = 0

onMounted(async () => {
  try {
    faceDetector = await createFaceDetector()
    detectorReady.value = true
    statusMsg.value = '模型加载完成，准备就绪'
  } catch (err) {
    console.error('Failed to load FaceDetector:', err)
    statusMsg.value = '模型加载失败，请检查网络连接'
  }
})

onBeforeUnmount(() => {
  stopDetection()
})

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
    statusMsg.value = '正在检测...'
    detectLoop()
  } catch (err) {
    console.error('Camera access failed:', err)
    statusMsg.value = '无法访问摄像头，请确保已授权'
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
  faceCount.value = 0
}

function detectLoop() {
  if (!isRunning.value || !videoRef.value || !canvasRef.value || !faceDetector) return

  const startTime = performance.now()
  const results: FaceDetectorResult = faceDetector.detectForVideo(videoRef.value, startTime)

  // FPS calculation
  frameCount++
  if (startTime - lastTime >= 1000) {
    fps.value = frameCount
    frameCount = 0
    lastTime = startTime
  }

  drawResults(results)
  faceCount.value = results.detections.length

  animFrameId = requestAnimationFrame(detectLoop)
}

function drawResults(results: FaceDetectorResult) {
  const canvas = canvasRef.value!
  const ctx = canvas.getContext('2d')!
  const vw = videoRef.value!.videoWidth
  const vh = videoRef.value!.videoHeight
  canvas.width = vw
  canvas.height = vh
  ctx.clearRect(0, 0, vw, vh)
  ctx.drawImage(videoRef.value!, 0, 0, vw, vh)

  for (const detection of results.detections) {
    const bbox = detection.boundingBox
    const x = bbox.originX * vw
    const y = bbox.originY * vh
    const w = bbox.width * vw
    const h = bbox.height * vh

    // Draw bounding box
    ctx.strokeStyle = '#6C63FF'
    ctx.lineWidth = 3
    ctx.shadowColor = '#6C63FF'
    ctx.shadowBlur = 12
    ctx.strokeRect(x, y, w, h)
    ctx.shadowBlur = 0

    // Draw label background & text
    ctx.fillStyle = '#6C63FF'
    ctx.fillRect(x, y - 26, w, 26)
    ctx.fillStyle = '#fff'
    ctx.font = '600 13px Outfit, sans-serif'
    const confidence = detection.categories?.[0]?.score ?? bbox.width
    ctx.fillText(`Face ${Math.round(confidence * 100)}%`, x + 8, y - 8)

    // Draw 6 face keypoints (like MediaPipe Studio)
    if (detection.keypoints && detection.keypoints.length > 0) {
      ctx.fillStyle = '#FF4081'
      for (const kp of detection.keypoints) {
        const kpx = kp.x * vw
        const kpy = kp.y * vh
        ctx.beginPath()
        ctx.arc(kpx, kpy, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
  }
}
</script>

<template>
  <div class="page">
    <header class="page-header">
      <div>
        <h2>人脸检测</h2>
        <p>基于 BlazeFace Short Range 模型实时检测视频流中的人脸</p>
      </div>
      <div class="stats-row">
        <div class="stat-pill">
          <span class="stat-label">检测到</span>
          <strong>{{ faceCount }}</strong>&nbsp;张人脸
        </div>
        <div class="stat-pill">
          <span class="stat-label">帧率</span>
          <strong>{{ fps }}</strong>&nbsp;FPS
        </div>
      </div>
    </header>

    <div class="viewport">
      <div class="video-wrapper">
        <video ref="videoRef" autoplay playsinline muted style="display:none" />
        <canvas ref="canvasRef" class="detection-canvas" />
        <div v-if="!isRunning" class="overlay-hint">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <p>{{ statusMsg }}</p>
        </div>
      </div>

      <div class="controls">
        <button v-if="!isRunning" class="btn-start" :disabled="!detectorReady" @click="startDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          启动检测
        </button>
        <button v-else class="btn-stop" @click="stopDetection">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>
          停止检测
        </button>
        <span class="model-tag">BlazeFace</span>
      </div>
    </div>

    <div class="info-cards">
      <div class="icard">
        <h4>功能特性</h4>
        <ul>
          <li>实时视频流人脸检测</li>
          <li>最多支持 10 张人脸</li>
          <li>GPU 加速推理</li>
          <li>边界框可视化</li>
        </ul>
      </div>
      <div class="icard">
        <h4>模型参数</h4>
        <ul>
          <li>模型：BlazeFace Short Range</li>
          <li>运行模式：VIDEO 流式</li>
          <li>Delegate：GPU / WebGL</li>
          <li>置信度阈值：默认</li>
        </ul>
      </div>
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
}
.controls {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 14px;

  .btn-start {
    @include btn-base;
    background: linear-gradient(135deg, $primary, $primary-dark);
    color: #fff;
    &:hover:not(:disabled) { box-shadow: 0 6px 20px rgba($primary, 0.35); transform: translateY(-1px); }
    &:disabled { opacity: 0.5; cursor: not-allowed; }
  }
  .btn-stop {
    @include btn-base;
    background: linear-gradient(135deg, $accent-red, $accent-red-dark);
    color: #fff;
    &:hover { box-shadow: 0 6px 20px rgba($accent-red, 0.35); transform: translateY(-1px); }
  }
  .model-tag {
    padding: 6px 14px;
    border-radius: $radius-sm;
    font-size: 12px;
    font-weight: 600;
    font-family: $font-mono;
    background: rgba($primary, 0.08);
    color: $primary;
  }
}

.info-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 18px;

  .icard {
    @include card-base;
    h4 { @include font-heading(15px); margin-bottom: 12px; }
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
        background: $primary;
      }
    }
  }
}

@media (max-width: $breakpoint-md) {
  .page-header { flex-direction: column; }
  .info-cards { grid-template-columns: 1fr; }
}
</style>
