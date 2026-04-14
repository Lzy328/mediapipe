import { FilesetResolver, FaceDetector } from '@mediapipe/tasks-vision'

let faceDetector: FaceDetector | null = null

export async function createFaceDetector(): Promise<FaceDetector> {
  if (faceDetector) return faceDetector

  try {
    const vision = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
    )

    faceDetector = await FaceDetector.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite',
        delegate: 'GPU',
      },
      runningMode: 'VIDEO',
      numFaces: 10,
    })

    return faceDetector
  } catch (error) {
    throw new Error(`面部识别器初始化失败: ${error instanceof Error ? error.message : error}`)
  }
}
