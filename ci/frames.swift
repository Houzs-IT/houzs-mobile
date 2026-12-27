// swift ci/frames.swift video.mov outdir: a picture every 0.5 s of the first 24 s.
import AVFoundation
import AppKit

let args = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let maker = AVAssetImageGenerator(asset: asset)
maker.requestedTimeToleranceBefore = .zero
maker.requestedTimeToleranceAfter = .zero
for i in 0..<48 {
    let done = DispatchSemaphore(value: 0)
    maker.generateCGImageAsynchronously(for: CMTime(value: CMTimeValue(i), timescale: 2)) { image, _, _ in
        if let image = image, let png = NSBitmapImageRep(cgImage: image).representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: String(format: "%@/frame-%02d.png", args[2], i)))
        }
        done.signal()
    }
    done.wait()
}
