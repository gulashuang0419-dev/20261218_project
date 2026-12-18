import {cpSync,copyFileSync} from 'node:fs'
const vision = 'node_modules/@mediapipe/tasks-vision'
cpSync('public','dist',{recursive:true})
copyFileSync('hand_landmarker.task','dist/hand_landmarker.task')
copyFileSync('face_landmarker.task','dist/face_landmarker.task')
copyFileSync(vision+'/vision_bundle.mjs','dist/vision.mjs')
cpSync(vision+'/wasm','dist/wasm',{recursive:true})
