const info = await navigator.mediaCapabilities.decodingInfo({
type: 'file',
video: { contentType: 'video/mp4; codecs="av01.0.05M.08"',
           width: 1920, height: 1080, bitrate: 3_000_000, framerate: 30 },
});
console.log(info.supported, info.smooth, info.powerEfficient);
