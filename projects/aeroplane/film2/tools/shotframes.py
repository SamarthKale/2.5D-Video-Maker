import json, math
W=json.load(open('src/words.json')); FPS=30
def first(l): return [x for x in W if x['line']==l][0]['s']
def word(l,st,nth=0): return [x for x in W if x['line']==l and x['w'].lower().startswith(st)][nth]['s']
def lend(l): return [x for x in W if x['line']==l][-1]['e']
cutAt=lambda t:(math.floor(t*FPS)+0.5)/FPS
raw=[word(0,'weird')-.1,first(1)-.1,word(1,'burned')-.15,first(2)-.1,word(2,'crooked')-.1,word(2,'really')-.1,first(3)-.1,word(3,'terrible')-.1,first(4)-.1,word(4,'left')-.1,word(4,'letters')-.1,first(5)-.1,word(5,'recited')-.1,word(5,'until')-.1,first(6)-.1,word(6,'counting')-.12,first(7)-.05,first(8)-.1,word(8,'mud')-.1,word(8,'scratches')-.1,word(8,'never')-.1,first(9)-.1,word(9,'down')-.1,word(9,'through')-.1,word(9,'past')-.1,first(10)-.25,first(11)-.1,word(12,'option',0)-.15,word(12,'option',1)-.15,word(12,'which')-.1]
cuts=[0]+[cutAt(x) for x in raw]; dur=round((lend(12)+2.2)*FPS)/FPS; cuts.append(dur)
json.dump(dict(cuts=cuts,dur=dur),open('out/cuts.json','w'))
print('dur',dur,'frames',round(dur*FPS))
import sys
mode=sys.argv[1] if len(sys.argv)>1 else 'mid'
fr=[]
for i in range(len(cuts)-1):
    a,b=cuts[i],cuts[i+1]
    fr.append(int((a+(b-a)*(0.3 if mode=='mid' else 0.8))*FPS))
print(' '.join(map(str,fr)))
print([round(cuts[i+1]-cuts[i],2) for i in range(len(cuts)-1)])
