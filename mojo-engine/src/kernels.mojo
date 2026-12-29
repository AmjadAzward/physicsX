from std.math import sqrt
from std.ffi import c_size_t


comptime Buf = Pointer[Float64, MutUnsafeUntrackedOrigin]

@export("px_compute")
def compute(src: Buf, dst: Buf, count: c_size_t, op: Int32, gravity: Float64, soft: Float64, limit: Int32) abi(.c):
    var n = Int(count)
    if op == 3 or op == 4:
        var acc = SIMD[DType.float64, 4](0)
        var end = n // 4 * 4
        for i in range(0, end, 4):
            var a = SIMD[DType.float64, 4](0)
            comptime for lane in range(4):
                a[lane] = src[unsafe_offset=i+lane]
            if op == 3:
                a = a * 2.0 + 1.0
                comptime for lane in range(4):
                    dst[unsafe_offset=i+lane] = a[lane]
            else:
                acc += a
        var total = acc.reduce_add()
        for i in range(end, n):
            if op == 3:
                dst[unsafe_offset=i] = src[unsafe_offset=i] * 2.0 + 1.0
            else:
                total += src[unsafe_offset=i]
        if op == 4:
            dst[unsafe_offset=0] = total
        return

    for i in range(n):
        var k = 6 * i
        var x = src[unsafe_offset=k]
        var y = src[unsafe_offset=k+1]
        var u: Float64 = 0
        var v: Float64 = 0
        if op == 1:
            u = x + src[unsafe_offset=k+2] * soft
            v = y + src[unsafe_offset=k+3] * soft
        elif op == 2:
            var a: Float64 = 0
            var b: Float64 = 0
            u = -1
            for j in range(Int(limit)):
                var t = a*a - b*b + x
                b = 2*a*b + y
                a = t
                if a*a + b*b > 4:
                    u = Float64(j+1)
                    break
        else:
            if op == 6:
                u = 0.5 * src[unsafe_offset=k+4] * (src[unsafe_offset=k+2]*src[unsafe_offset=k+2] + src[unsafe_offset=k+3]*src[unsafe_offset=k+3])
            for j in range(n):
                if i == j:
                    continue
                var l = j*6
                var dx = src[unsafe_offset=l]-x
                var dy = src[unsafe_offset=l+1]-y
                var d = dx*dx + dy*dy
                if op == 5:
                    var r = src[unsafe_offset=k+5] + src[unsafe_offset=l+5]
                    if d < r*r:
                        u += 1
                elif op == 6:
                    v -= 0.5 * gravity * src[unsafe_offset=k+4] * src[unsafe_offset=l+4] / sqrt(d+soft*soft)
                else:
                    d += soft*soft
                    var f = gravity * src[unsafe_offset=l+4] / (d * sqrt(d))
                    u += dx*f
                    v += dy*f
        dst[unsafe_offset=2*i] = u
        dst[unsafe_offset=2*i+1] = v

