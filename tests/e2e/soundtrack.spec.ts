import { test, expect } from "@playwright/test";

test.beforeEach(async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.addInitScript(()=>{
    const now=new Date().toISOString();
    localStorage.setItem("coachfi-consent-v1",JSON.stringify({
      version:"2026-05-10", acceptedAt:now, termsAccepted:true,privacyAccepted:true,
      optional:{aiCoach:false, voice:false,leaderboard:false,blockchain:false}
    }));
    localStorage.setItem("coachfi-mode-v1",JSON.stringify({mode:"adult",selectedAt:now,adultConfirmedAt:now}));
    localStorage.setItem("coachfi-user",JSON.stringify({name:"",goal:"",setupDone:true}));
    const players:AudioContext[]=[];
    Object.assign(window,{players});
    window.AudioContext=class extends AudioContext {
      constructor() {super();players.push(this);}
    };
  });
});

test("music only starts on request, pauses during play and stops on leaving the game",async({page})=>{
  const get=(name:string)=>page.getByRole("button",{name,exact:true});
  const state=()=>page.evaluate(()=>(window as Window & {players?:AudioContext[]}).players?.[0]?.state);
  const tracks:string[]=[];
  page.on("request",r=>{if(r.url().includes("/music/"))tracks.push(r.url())});
  await page.goto("/play");
  await get("Game music").click();
  expect(tracks).toEqual([]);
  await get("Play music").click();
  await expect(get("Stop music")).toBeVisible();
  expect(tracks[0]).toContain("hazelnut-hop.mp3");
  await expect.poll(state).toBe("running");
  await get("Close").click();
  await get("Play").click();
  await get("Pause").click();
  await expect.poll(state).toBe("suspended");
  await get("Resume").click();
  await expect.poll(state).toBe("running");
  await get("Heroes").click();
  await page.getByRole("link",{name:"Back",exact:true}).click();
  await expect.poll(state).toBe("closed");
});

test("study ambient survives lesson navigation and volume is remembered without autoplay",async({page})=>{
  const get=(name:string)=>page.getByRole("button",{name,exact:true});
  const requests:string[]=[];
  page.on("request",r=>{if(r.url().includes("/music/"))requests.push(r.url())});
  await page.goto("/learn");
  await get("Study music").click();
  await get("Play music").click();
  await expect(get("Stop music")).toBeVisible();
  await page.getByRole("slider").press("ArrowLeft");
  await get("Close").click();
  await page.locator('main a[href="/learn/money-mindset"]').click();
  await expect(page).toHaveURL(/money-mindset$/);
  await get("Study music").click();
  await expect(get("Stop music")).toBeVisible();
  await expect(page.getByRole("slider")).toHaveValue("34");
  await page.reload();
  await get("Study music").click();
  await expect(get("Play music")).toBeVisible();
  await expect(page.getByRole("slider")).toHaveValue("34");
  expect(requests).toHaveLength(1);
  expect(requests[0]).toContain("willow-432.mp3");
});
