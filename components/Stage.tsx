import type { ReactNode } from "react";
import type { StoryId } from "@/lib/milaStories";
import styles from "./Stage.module.css";

export function Stage({ scene, happy, children }: { scene: StoryId; happy: boolean; children: ReactNode }) {
  return (
    <div className={styles.stage} data-scene={scene}>
      <svg className={styles.art} viewBox="0 0 450 250" aria-hidden="true">
        <circle cx="281" cy="145" r="115" fill="#fff" opacity=".11" />
        <circle cx="281" cy="145" r="92" fill="#fff" opacity=".1" />
        {scene === "concert" && <>
          <path fill="#fff" opacity=".16" d="M66 0h22l155 250H80zM390 0h22l-5 250H236z" />
          <g fill="#291a60">
            {Array.from({ length: 31 }, (_, i) => <rect key={i} x={i*15} y={225 - 23*Math.cos(i*1.6)} width="10" height="62" rx="5" />)}
          </g>
          <path fill="#ffdb75" d="M144 86v-42l41-10v42a12 9 -20 1 1-6-8V46l-29 7v32a12 9 -20 1 1-6-8z" />
        </>}
        {scene === "trip" && <>
          <circle fill="#ffdf91" cx="367" cy="110" r="59" />
          <path stroke="white" fill="none" strokeWidth="4" strokeLinecap="round" d="M108 76q12-8 22 3 10-11 20-9m-4-29q9-4 14 2 6-7 14-6"/>
          <path fill="#5edcda" d="M0 206q60-37 140-16t160-4t150-10v74H0z"/>
          <path fill="#2784a6" d="M0 208q90 24 170-2t160 4t120-3v43H0z"/>
        </>}
        {scene === "party" && <>
          <path fill="none" stroke="#382054" strokeWidth="4" d="M0 0Q180 134 450 0" />
          {[35,90,150,210,270,330,390,444].map((x,i) => <circle key={x} cx={x} cy={12+60*Math.sin(x/450*Math.PI)} r="9" fill={i%2 ? "#ffc77b" : "#fcf59f"} />)}
          <path fill="#43245d" d="M0 250v-37h80v-40h60v24h100v-34h50v50h40v-30h80v-44h40v111z" />
        </>}
        {[[119,146],[202,92],[363,67],[408,141],[162,197],[306,23]].map(([x,y],i) =>
          <path key={x} transform={`translate(${x} ${y}) scale(${i%2 ? 0.7 : 1})`} fill={i%2 ? "#ffd46f" : "#fff"} d="M0-12Q2-2 11 0Q2 2 0 12Q-2 2-11 0Q-2-2 0-12" />)}
      </svg>
      <img className={styles.mila} src={happy ? "/brand/mila/mila-happy.svg" : "/brand/mila/mila-talk.svg"} alt="" />
      <div className={styles.copy}>{children}</div>
    </div>
  );
}
