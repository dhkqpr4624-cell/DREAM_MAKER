"""Authored wardrobe specs: distinct cuts, material, coordinated default fabric colours."""
# id|name|top|lower|shoe|material|primary secondary outer accent trim footwear|style|season|formality|occupation
RAW='''M01|Basic Casual|tee|straight|sneaker|cotton|719e95 485e83 719e95 e7d7bd 384f55 846d5c|casual|all|casual|
M02|Hoodie Casual|hoodie|cargo|sneaker|cotton|a35f50 777751 a35f50 d9c4a1 654638 6b777c|casual|cool|casual|
M03|Striped Shirt|stripe|chino|loafer|cotton|d8d3bc a39776 d8d3bc 526b83 596776 765039|casual|all|smart|
M04|Cardigan Casual|cardigan|tailored|loafer|knit|e7d9ba 4f586a 678573 b69a68 50574f 654b3d|casual|cool|smart|
M05|Knitwear|sweater|relaxed|loafer|knit|b78c5e 6b777f b78c5e e1c095 715340 705144|casual|cool|casual|
M06|Denim Jacket|denim|straight|sneaker|denim|d8ccae 4e4b59 55799b bcb09a 344a62 777c80|casual|all|casual|
M07|Leather Jacket|leather|straight|boot|leather|d5c5b2 526782 583e38 b59b75 372d32 493638|casual|cool|smart|
M08|Summer Resort|linen|shorts|sandal|linen|d9c7a2 7c9c99 d9c7a2 d7a76c 87765b 9a7650|summer|warm|casual|
M09|Classic Suit|suit|tailored|formal|suit|dfd7c8 45566f 45566f 935846 2d384a 3b3235|formal|all|formal|business
M10|Three-Piece Suit|vestsuit|tailored|formal|suit|e1d6c2 776452 776452 6f8c85 483d38 4c3733|formal|all|formal|business
M11|Office Wear|rolled|tailored|formal|cotton|9eb8c4 535668 9eb8c4 80644a 3c4958 523b32|business|all|smart|business
M12|Tuxedo|tux|tailored|formal|suit|ece5d6 383746 383746 d7c5ac 252532 34303a|formal|all|black tie|
M13|Trench Coat|trench|tailored|formal|linen|6a7a86 5d646b b69a72 7b6044 8a7156 654639|seasonal|cool|smart|
M14|Winter Wool Coat|wool|relaxed|boot|wool|ad9b81 55646b 4f6871 94856f 354653 59483b|seasonal|winter|smart|
M15|Winter Puffer|puffer|cargo|boot|waterproof|ad755a 535c72 a16851 d5ad75 574141 4c515a|seasonal|winter|casual|
M16|Tracksuit|track|track|runner|sport|457c84 457c84 457c84 e8d8bd 345d6a 526a7d|sport|all|casual|
M17|Mechanic Workwear|coverall|cargo|workboot|denim|536c83 536c83 536c83 cfaa72 36485a 52463d|work|all|uniform|mechanic
M18|Cafe Uniform|vest|tailored|loafer|cotton|d7ccae 4d565b 866047 e5c49a 544539 554238|work|all|uniform|cafe
M19|Doctor Outfit|doctor|tailored|formal|cotton|86a6ab 526579 e3e3d5 567d86 a5b3b3 595a5c|professional|all|uniform|medicine
M20|Pajamas|pajama|relaxed|slipper|cotton|9aabc3 9aabc3 9aabc3 e0cfb7 65768d 96807b|sleep|all|casual|
F01|Basic Casual|croptee|slim|sneaker|cotton|d28c85 526b91 d28c85 f0d8be 8b5a5a 847e82|casual|all|casual|
F02|Hoodie Casual|shorthood|shorts|sneaker|cotton|b19ac3 61738d b19ac3 e6d8e8 78688b 8d818d|casual|warm|casual|
F03|Pleated Skirt|blouse|pleat|sockloafer|cotton|e1d7c8 6c7b9e e1d7c8 b7a4ab 7d7b91 66504d|casual|all|smart|
F04|Cardigan Style|shortcard|midi|flat|knit|e4d8be a58270 7c9c83 c8ad89 506b60 78514c|casual|cool|smart|
F05|Knitwear|wideknit|longskirt|boot|knit|bd8f7c 656e80 bd8f7c e2bca0 825a4e 5e4944|casual|cool|casual|
F06|Denim Jacket|shortdenim|miniskirt|sneaker|denim|f0d6c2 92706c 6888ad daae8d 455a78 9b7775|casual|all|casual|
F07|Leather Jacket|shortleather|slim|boot|leather|e3c7b0 726b75 7a4248 d1b59e 4b3039 4a363d|casual|cool|smart|
F08|Summer Dress|sundress|dress|sandal|linen|e2b87d e2b87d e2b87d d77c83 9c785d 947251|summer|warm|casual|
F09|Business Pantsuit|pantsuit|wide|formal|suit|e3d4be 8d747d 8d747d d0b9aa 624e59 58404a|business|all|formal|business
F10|Business Skirt Suit|skirtsuit|pencil|flat|suit|d6d7d0 586f7d 586f7d c1a9a0 3a4d5c 59494b|business|all|formal|business
F11|Office Wear|bowblouse|wide|flat|cotton|bfd1bf 997d6b bfd1bf b88677 728b75 735654|business|all|smart|business
F12|Evening Gown|gown|gown|formal|satin|7d5d94 7d5d94 7d5d94 d1b6a1 4d395c 6e4c69|formal|all|black tie|
F13|Trench Coat|ftrench|slim|boot|linen|c4ad94 6d6471 b69b8e 8e625d 85665f 67434a|seasonal|cool|smart|
F14|Winter Wool Coat|fwool|longskirt|boot|wool|cda996 77768a 6f657e b89da1 4f435f 5e434a|seasonal|winter|smart|
F15|Winter Puffer|fpuffer|slim|boot|waterproof|c4a4bb 656e83 b18da9 e3c7cd 775771 66596a|seasonal|winter|casual|
F16|Tracksuit|ftrack|trackslim|runner|sport|b97081 b97081 b97081 e9d4c6 814b62 8e7c91|sport|all|casual|
F17|Denim Overalls|overall|relaxed|sneaker|denim|e9cd9e 6189a0 6189a0 d6b783 456477 867867|work|all|casual|
F18|Cafe Uniform|apronblouse|midi|flat|cotton|e9d8c9 657a76 b88b6f f0d6b7 77534c 735747|work|all|uniform|cafe
F19|Doctor Outfit|fdoctor|slim|flat|cotton|bb9aa0 626e82 e7e6df 719fa1 b0b6b9 77727a|professional|all|uniform|medicine
F20|Pajamas|fpajama|relaxed|slipper|cotton|d4a9b3 d4a9b3 d4a9b3 f5e0d3 9b798d c3a3a1|sleep|all|casual|
U01|Chef Uniform|chef|relaxed|workboot|cotton|e4ddd0 57585d e4ddd0 b9adb0 93918b 49474c|professional|all|uniform|culinary
U02|Artist Workwear|artist|relaxed|sneaker|cotton|b2aa91 647985 98704e d4a679 614d3c 78746e|work|all|casual|art
U03|Gardener Workwear|garden|cargo|workboot|denim|b5a27c 6e835b 6e835b c6ac6c 485e43 634b39|work|all|uniform|garden
U04|Medical Scrubs|scrub|relaxed|runner|cotton|609a9f 609a9f 609a9f cad9cc 3d717d 9aa7aa|professional|all|uniform|medicine
U05|Firefighter Uniform|fire|cargo|workboot|waterproof|b38b53 b38b53 b38b53 e5d785 735439 514339|professional|all|uniform|fire service
U06|Police Uniform|police|tailored|workboot|suit|546c86 44566f 546c86 c9b581 344354 3c3b43|professional|all|uniform|police
U07|Rainwear|rain|rainpants|rainboot|waterproof|d8b36a 597480 d8b36a e7d5a1 967b49 426c70|seasonal|rain|casual|
U08|Hiking Outfit|hike|cargo|workboot|waterproof|78947b 9f8f70 78947b c5a66c 466655 745b45|sport|all|casual|'''
CHANNELS=['Primary','Secondary','Outerwear','Accent','Trim','Footwear']
DESIGNS={}
for line in RAW.splitlines():
 id,name,top,lower,shoe,mat,colors,style,season,formality,job=line.split('|')
 DESIGNS[id]=dict(id=id,name=name,category={'M':'masculine','F':'feminine','U':'unisex'}[id[0]],top=top,lower=lower,shoe=shoe,material=mat,colors=dict(zip(CHANNELS,colors.split())),style=style,season=season,formality=formality,occupation=job or None)
# garment construction parameters: sleeve length (upper+lower arm fraction), torso ease, outer, hem
TOPS={
 'tee':(.48,.70,False),'croptee':(.38,.48,False),'hoodie':(1.75,1.38,True),'shorthood':(1.65,1.25,True),'stripe':(.62,.65,False),'cardigan':(1.72,.95,True),'shortcard':(1.65,.75,True),'sweater':(1.80,1.03,False),'wideknit':(1.70,1.45,False),'denim':(1.72,1.0,True),'shortdenim':(1.58,.90,True),'leather':(1.78,.92,True),'shortleather':(1.62,.83,True),'linen':(.68,.82,False),'suit':(1.80,.78,True),'vestsuit':(1.80,.82,True),'rolled':(1.28,.62,False),'tux':(1.81,.83,True),'trench':(1.83,1.2,True),'ftrench':(1.77,1.05,True),'wool':(1.85,1.48,True),'fwool':(1.82,1.31,True),'puffer':(1.81,1.92,True),'fpuffer':(1.76,1.70,True),'track':(1.80,.93,True),'ftrack':(1.73,.79,True),'coverall':(1.71,1.01,False),'vest':(.98,.68,True),'doctor':(1.76,1.10,True),'fdoctor':(1.73,.92,True),'pajama':(1.68,.89,False),'fpajama':(.65,.99,False),'blouse':(.66,.75,False),'bowblouse':(1.45,.78,False),'pantsuit':(1.76,.72,True),'skirtsuit':(1.60,.71,True),'sundress':(0,.55,False),'gown':(.13,.52,False),'overall':(.47,.68,False),'apronblouse':(.58,.65,False),'chef':(1.77,1.0,False),'artist':(1.22,.81,False),'garden':(.68,.91,False),'scrub':(.75,.91,False),'fire':(1.87,1.75,True),'police':(.89,.81,False),'rain':(1.85,1.53,True),'hike':(1.74,1.19,True)}
LOWERS={'straight':(.55,2),'slim':(.30,2),'cargo':(.98,2),'chino':(.72,2),'tailored':(.47,2),'relaxed':(.90,2),'wide':(1.43,2),'shorts':(.69,.62),'track':(.72,2),'trackslim':(.38,2),'rainpants':(.95,2)}
SKIRTS={'pleat':(13,10.5),'midi':(8,10.8),'longskirt':(5,11.7),'miniskirt':(16,9.4),'dress':(10,11.5),'pencil':(12,7.6),'gown':(2.6,13.3)}
COATS={'trench':(10,10.0),'ftrench':(8,10.6),'wool':(8,10.6),'fwool':(6,11.5),'doctor':(12,9.5),'fdoctor':(14,9.0),'rain':(15,10.6)}
MOTION={'fitted':[0,.02,.04],'loose':[.08,.32,.65],'pleat':[.11,.50,1.10],'long':[.13,.65,1.3],'coat':[.09,.45,.95],'apron':[.07,.36,.75],'heavy':[.04,.18,.40],'tie':[.08,.3,.6]}
