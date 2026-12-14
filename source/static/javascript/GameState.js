// Modified 2026-12-14 for Leslie Leaming. Scored edition, local saves and embedded artwork. GPL v2.
// Modified 2026-12-14 for the classroom rescue edition. See README.md.
/*
 * Here are the parameters and values:
 * mvBoulder -- 1 means DankRoom and Tunnel are connected. Also means that the 
 			Boulder is in the SmallHole
 * pullLever -- Library and BackRoom are connected
 * AthenaComboEntered -- currently in Athena cluster
 * rmLargeBoulder -- RockyPath and Farm are connected. Also means that the LargeBoulder
 			has been removed
 * HouseMade -- Clearing and House are connected (user has made a House)
 * rmBrambles -- Clearing and OminousLookingPath are connected. Also means that 
 			ThornyBrambles have been removed
 * openSlide -- CaveOfDisgtruntledTrolls and Slide are connected. Also means that the
 			UglyTroll has been rm'ed or mv'ed
 * touchGear -- Gear was made in ArtisanShop, Artisan text changed
 * FiveGearsCopied -- five Gears copied in ArtisanShop, Artisan text changed
 * CornCopied -- corn copied in Farm
 * touchPlank -- Plank made in BrokenBridge
 * sudoComplete -- entered paradise (current location is paradise)
 */

function GameState(){
	//game starts at home unless loaded from cookie
	this.currentRoom = Home; 
	this.params = {};
};

GameState.prototype.getCurrentRoom=function(){return tracker.restore(this);};
GameState.prototype.setCurrentRoom=function(room){this.currentRoom=room;};
GameState.prototype.update = function(name_prop, val){
	this.params[name_prop] = val;
};

GameState.prototype.applyState = function(param_name, replay){
	var re = (typeof replay === 'undefined') ? false : replay;
	state.update(param_name, "1");
	switch(param_name){
		case "childRescued":
            Cage.removeItem("KidnappedChild");
            Cage.changeIntroText("The girl has gone home.");
            CaveOfDisgruntledTrolls.changeIntroText("The cave still smells like feet. The girl has escaped.");
            TownSquare.getItemFromName("DistraughtLady").addCmdText("less", "My daughter made it home! Thank you for helping her. I came back to tell everyone the good news.");
            CryingMan.addCmdText("less", "My daughter is home safe! These are tears of joy. Thank you for helping our family.");
            break;
        case "mvBoulder": 
			link_rooms(DankRoom, Tunnel);
			SmallHole.addItem(Boulder);
			if (re) DankRoom.removeItem("Boulder");
			break;
		case "pullLever":
			link_rooms(Library, BackRoom);
    		break;
    	case "rmLargeBoulder":
    		link_rooms(RockyPath, Farm);
    		if (re) RockyPath.removeItem("LargeBoulder");
    		break;
    	case "touchGear":
    		Artisan.addCmdText("less", "Well that’s lovely, thank you, but you can’t expect me to make\
anything with just one gear! Can’t you copy it?\n\
...\n\
*sigh* I can see you are going to need a lot of training. Just say “cp [ITEM] [NEWITEM]”.\
[ITEM]’s the name of the item that you want copy, and [NEWITEM]’s the new name of the\
copy, got it? Then poof! You’ll have shiny new item. I need five more gears so you’d better\
get started! Just call them gear1, gear2, gear3, gear4, and gear5, please.");
    		ArtisanShop.addCommand("cp");
    		if (re) ArtisanShop.addItem(new Item("Gear", "This is a Gear","item_gear.gif"));
    		else ArtisanShop.getItemFromName("Gear").changePicName("item_gear.gif");
    		break;
    	case "FiveGearsCopied":
    		Artisan.addCmdText("less", "Ha, finished already? I guess you learn fast. Well, \
thanks for your assistance.");
    		if (re){
	    		ArtisanShop.addItem(new Item("gear1", "This is a Gear","item_gear.gif"));
	    		ArtisanShop.addItem(new Item("gear2", "This is a Gear","item_gear.gif"));
	    		ArtisanShop.addItem(new Item("gear3", "This is a Gear","item_gear.gif"));
	    		ArtisanShop.addItem(new Item("gear4", "This is a Gear","item_gear.gif"));
	    		ArtisanShop.addItem(new Item("gear5", "This is a Gear","item_gear.gif"));
    		}
    		break;
    	case "CornCopied":
    	    Farmer.addCmdText("less", "It’s a miracle! Thank you, friend. May the Admin bless you.");
    	    if (re) Farm.addItem(new Item("AnotherEarOfCorn", "This is AnotherEarOfCorn"));
    	    break;
    	case "HouseMade":
    		if (re) Clearing.addChild(new Room("House", "This is a House"));
    		Clearing.getChildFromName("House").addCmdText("cd", "You are entering the House that you made.");
  	 		Clearing.getChildFromName("House").addCmdText("ls", "You made this house for the man. How thoughtful of you!");
  		  	Clearing.removeCmdText("cd");
    		Clearing.changeIntroText("There's a small grassy clearing here, with a man sitting on a \
stone, weeping. Behind him is a pile of rubble and a small white house.");
    		if (!this.params.childRescued) CryingMan.addCmdText("less", "Thank you for making me the House!  Why am I still crying?  These are tears of joy.  Can't a man openly express his emotions?");
    		break;
    	case "touchPlank":
    		Clearing.addCommand("cd");
    		Clearing.removeCmdText("cd");
    		BrokenBridge.removeCmdText("cd");
    		BrokenBridge.changeIntroText("A creaky rope bridges stretches across a chasm.");
    		if (re) BrokenBridge.addItem(new Item("Plank","This is a Plank.","item_plank.gif"));
    		else BrokenBridge.getItemFromName("Plank").changePicName("item_plank.gif");
    		break;
    	case "rmBrambles":
    		link_rooms(OminousLookingPath, CaveOfDisgruntledTrolls) ;
    		if (re) OminousLookingPath.removeItem("ThornyBrambles");
    		break;
    	case "sudoComplete":
    		KernelFiles.removeCommand("IHTFP");
    		KernelFiles.removeCmdText("IHTFP");
    		link_rooms(KernelFiles, Paradise);
    		enterRoom(Paradise);
    		break;
    	case "openSlide":
    		Slide.addCommand("cd");
    		Slide.addCmdText("cd", "It's just a Slide. Keep going. You're almost at the KernelFiles.");
    		if (re) CaveOfDisgruntledTrolls.removeItem("UglyTroll");
    		break;
    	case "AthenaComboEntered":
    		AthenaCluster.addCommand("ls");
    		AthenaCluster.removeCmdText("ls");
		    AthenaCluster.addCommand("cd");
		    // AthenaCluster.addCmdText("cd", "You have correctly entered the cluster combo. You may enter.");
		    enterRoom(AthenaCluster);
		    MIT.removeCommand("terminus");
		    MIT.removeCmdText("terminus");
		    break;
		case "addMagicLocker": 
			link_rooms(Home, MagicLocker);
			break;
		default: 
			break;
	};
};