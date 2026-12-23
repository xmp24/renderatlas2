# música CC0 de FreePD: rota para que no suenen todos igual (nunca «After the End»)
FIT=[('Managing Mischief',2),('Going Bananas',1),('Silly Boy',1)]
DIG=[('Lurking Sloth',4),('Attic Secrets',1),('Busybody',1)]
def de(n): i=(n-1)//2;return (FIT if n%2 else DIG)[i%3]
