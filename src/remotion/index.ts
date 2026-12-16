// Entry for rendering the lessons to a video file with Remotion's CLI (the app itself plays them live).
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/caveat/700.css";
import { registerRoot } from "remotion";
import { RenderRoot } from "./RenderRoot";
registerRoot(RenderRoot);
