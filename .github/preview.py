import re
s=open('shots/u.xml').read()
m=re.search(r'text="Te espero na sala"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',s)
print((int(m[1])+int(m[3]))//2,(int(m[2])+int(m[4]))//2) if m else print("500 700")
