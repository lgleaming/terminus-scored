// Modified 2026-12-14 for Leslie Leaming. Scored edition, local saves and embedded artwork. GPL v2.
function Item(name, text, picname){
	this.itemname = name;
    this.picturename = (typeof picname === 'undefined') ? picture("none.gif"): picture(picname);
	this.cmd_text = (typeof text === 'undefined') ? {"less": "This is a generic item"} : {"less": text};
	this.valid_cmds = ["less"];
};

Item.prototype.addCmdText = function(cmd, text) {
	this.cmd_text[cmd] = text;
};

Item.prototype.addValidCmd = function(cmd){
	this.valid_cmds[this.valid_cmds.length] = cmd;
}

Item.prototype.toString = function(){
	return this.itemname;
}

Item.prototype.changePicName = function(newpicname){
	this.picturename = picture(newpicname);
};