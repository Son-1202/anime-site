'use client';
// One place that registers GSAP plugins and the custom eases (MOTION.md §1).
// Import gsap and plugins from here so registration always happens first.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, ScrambleTextPlugin, CustomEase, Flip);
  CustomEase.create('slam', 'M0,0 C0.18,0 0.32,1.32 0.52,1.12 0.68,0.96 0.8,1.02 1,1');
  CustomEase.create('snap', 'M0,0 C0.7,0 0.2,1 1,1');
}

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP };
