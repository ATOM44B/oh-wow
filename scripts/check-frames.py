"""Find broken (tiled) frames: the top 384 px strip repeats down the frame."""
import sys, subprocess, itertools, numpy as np
v = sys.argv[1]
raw = subprocess.run(["ffmpeg","-v","error","-i",v,"-vf","scale=270:480,format=gray","-f","rawvideo","-"],capture_output=True).stdout
d = np.frombuffer(raw, np.uint8).reshape(-1,480,270).astype(int)
diff = np.min(np.stack([np.abs(d[:, q:q+96, :] - d[:, 0:96, :]).mean(axis=(1,2)) for q in range(86, 104)]), axis=0)
bad = [i for i,x in enumerate(diff) if x < 4]
runs=[]
for k,g in itertools.groupby(enumerate(bad), lambda x:x[1]-x[0]):
    g=[x[1] for x in g]; runs.append((g[0],g[-1]))
print(len(d), "frames; bad:", len(bad), runs, "| min good diff:", round(min([x for x in diff if x>=4] or [0]),1))
