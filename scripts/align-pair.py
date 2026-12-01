#!/usr/bin/env python3
"""Warp an AI-edited image onto the geometry of its source, so before/after
sliders and zoom lenses line up. Uses ORB features + RANSAC homography on the
static architecture (walls, window, frames), which edits keep in place.

Usage: python3 -I scripts/align-pair.py <before.png> <after.png> <out.png>
Prints the number of inlier matches; below ~40 the alignment is unreliable and
the script falls back to a centre-crop resize.
"""
import sys
import cv2
import numpy as np

def main(bp, ap, out):
    b = cv2.imread(bp); a = cv2.imread(ap)
    gb = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY); ga = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
    orb = cv2.ORB_create(6000)
    kb, db = orb.detectAndCompute(gb, None); ka, da = orb.detectAndCompute(ga, None)
    m = cv2.BFMatcher(cv2.NORM_HAMMING).knnMatch(da, db, k=2)
    good = [x for x, y in (p for p in m if len(p) == 2) if x.distance < 0.75 * y.distance]
    H, inl = None, 0
    if len(good) >= 12:
        src = np.float32([ka[g.queryIdx].pt for g in good]).reshape(-1, 1, 2)
        dst = np.float32([kb[g.trainIdx].pt for g in good]).reshape(-1, 1, 2)
        H, mask = cv2.findHomography(src, dst, cv2.RANSAC, 6.0)
        inl = int(mask.sum()) if mask is not None else 0
    if H is not None and inl >= 40:
        w = cv2.warpPerspective(a, H, (b.shape[1], b.shape[0]), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
        print(f'{ap}: aligned with {inl} inliers')
    else:
        # fallback: centre-crop to the before aspect ratio, then resize
        th = int(round(a.shape[1] * b.shape[0] / b.shape[1]))
        y0 = max(0, (a.shape[0] - th) // 2)
        w = cv2.resize(a[y0:y0 + th], (b.shape[1], b.shape[0]), interpolation=cv2.INTER_LANCZOS4)
        print(f'{ap}: FALLBACK centre-crop ({inl} inliers)')
    cv2.imwrite(out, w)

if __name__ == '__main__':
    main(*sys.argv[1:4])
