'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

/**
 * The single place that imports and registers GSAP plugins (gsap-core / gsap-react skills:
 * register once, at module level, never inside a component that re-renders). Everything else
 * imports gsap from here; ESLint forbids importing it directly.
 */
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export { gsap, ScrollTrigger, SplitText, useGSAP };
