import { FilesetResolver, GestureRecognizer } from '@mediapipe/tasks-vision'

let gestureRecognizer: GestureRecognizer | null = null
export async function createGestureRecognizer(): Promise<GestureRecognizer> {
  try {
    if (gestureRecognizer) return gestureRecognizer

    console.log('开始加载 WASM...')
    const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
    )
    console.log('WASM 加载成功')

    console.log('开始创建识别器...')
    gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numHands: 2,
    })
    console.log('识别器创建成功')

    return gestureRecognizer
  } catch (error) {
    console.error('手势识别器初始化失败:', error)
    throw error
  }
}