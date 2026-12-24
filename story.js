/* Words: chapters, verses (original, written for this game) and field notes from research */
const CHAPTERS=[
 {t:'The water gardens',s:'Night. The king has shut the fountains.',p:[-198,0,0],yaw:Math.PI/2,time:0},
 {t:'The boulder gardens',s:'Guards walk where monks once slept.',p:[-99.5,0,0],yaw:Math.PI/2,time:.08},
 {t:'The mirror wall',s:'It remembers what the rock forgets.',p:[-61.6,0,22.4],yaw:Math.PI,time:.2},
 {t:'The painted women',s:'Nobody wrote down their names.',p:[-35,40,-22.5],yaw:0,time:.32},
 {t:'The sealed chamber',s:'Inside the rock, water is waiting.',p:[CH,0,11],yaw:Math.PI,time:.4},
 {t:'The lion gate',s:'The bees wake before the king does.',p:[-10.6,40,-47],yaw:Math.PI,time:.5},
 {t:'The palace in the sky',s:'Sunrise. One cup of water.',p:[38,TOP,0],yaw:-Math.PI/2,time:1}];
const NOTES=[
 ['king','Kashyapa and his father','Chronicle','The Culavamsa says Kashyapa took the throne from his father, King Dhatusena, with help from the army commander Migara, and had him walled up. That chronicle was written centuries later by monks who disapproved of him.'],
 ['water','“This is all my wealth”','Chronicle','Asked for his treasure, Dhatusena is said to have led his captors to the great Kala Wewa reservoir, lifted water in his hands and said it was all he owned.'],
 ['fountain','Fountains that still work','Established','The fountains run on gravity: water from higher ground travels through buried conduits and rises through pierced limestone discs. Some still play in the rainy season, about 1,500 years on.'],
 ['cobra','The Cobra Hood cave','Established','Monks lived among these boulders centuries before the palace. An early Brahmi inscription under this overhang records the gift of the cave by a chief named Naguli. Painted patterns survive on its ceiling.'],
 ['audience','The rock throne','Disputed','A wide seat is carved from a single boulder. Some call it a royal audience hall. Others think it was an empty throne honouring the Buddha.'],
 ['purpose','Palace, fortress or monastery?','Disputed','Most archaeologists see a royal palace and city. A minority argue it was a Buddhist monastery all along. After Kashyapa it was certainly given to monks, who stayed until the 13th or 14th century.'],
 ['mirror','The mirror wall','Established','Brick coated in white plaster and polished until the king could see himself. Later visitors scratched verses into it. The scholar Paranavitana published 685 of them, many addressed to the painted women.'],
 ['women','Who are the women?','Unsolved','Suggestions include celestial apsaras, ladies of the court, goddesses of cloud and lightning, and the Buddhist figure Tara. No inscription names them. About 22 survive. The paintings may once have covered a band some 140 m long.'],
 ['chamber','The sealed chamber','Invented','This room is made up for the game. No such chamber has been found inside the rock. The chronicle tradition only says that the old king was walled up; accounts differ on where.'],
 ['lion','The lion','Established','Visitors once walked between the paws and up through the body of an enormous lion. Only the paws and the first steps remain. The head fell long ago. The name Sinhagiri, Lion Rock, comes from it.'],
 ['bees','Not wasps','Established','The famous “wasps” of Sigiriya are mostly giant honeybees, called bambara. Their combs hang above the lion stairs, and swarms have closed the site more than once.'],
 ['summit','Water at the summit','Established','A popular story says water was pumped to the top. Archaeology points to something simpler: pools and cisterns cut to catch and keep the rain.'],
 ['end','How the king died','Disputed','In 495 CE Moggallana came back with an army. One account says Kashyapa’s elephant turned aside, his soldiers thought he was fleeing, and he died by his own hand. Other versions name poison.']];
const VERSES=[
 [[-176,.9,18.6],'The fountain asks the moon for nothing, and gets silver.'],
 [[-125,1.2,0],'I crossed on water. My sandals tell everyone.'],
 [[-97,1,-31],'A stone sat down here to think. It has not finished.'],
 [[-49.5,15,38.5],'Halfway up, I forgave the stairs.'],
 [[-35,29.2,-23.8],'I looked for the king in this wall and found a tired boy.'],
 [[CH+9,1,-8],'They closed the door on him. Water came in anyway.'],
 [[14.8,41,-42.5],'Brave lion. Even you have bees in your ear.'],
 [[16,TOP+1,-20],'From here every quarrel is the size of an ant.']];
const WOMEN=[
 ['The woman of cloud',['They will say I am a rain cloud, and my dark sister is the lightning.','Look down. We have no feet. Only cloud.','Take a blue flower. Clouds remember every river they came from.']],
 ['The woman of the court',['They will say I was a queen, on my way to the temple with flowers.','A king did look at me once. He asked the painter for more gold.','Take a red flower. It smells of a house that is gone.']],
 ['The woman of the sky',['They will say I am an apsara, and that I throw petals on the world.','I have held this one for so long. My wrist has never tired.','Take a white flower. Let it fall somewhere kind.']],
 ['The woman with no story',['They will say Tara, or a wife in mourning, or nobody.','Five hundred of us once. Rain took most. Nobody wrote a single name.','Take the last flower. When you reach the wall again, write something true.']]];
