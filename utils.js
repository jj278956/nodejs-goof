module.exports = {

  ran_no : function ( min, max ){
    return Math.floor( Math.random() * ( max - min + 1 )) + min;
  },

  uid : function ( len ){
    var str     = '';
    var src     = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var src_len = src.length;
    var i       = len;

    for( ; i-- ; ){
      str += src.charAt( this.ran_no( 0, src_len - 1 ));
    }

    return str;
  },

  forbidden : function ( res ){
    var body       = 'Forbidden';
    res.statusCode = 403;

    res.setHeader( 'Content-Type', 'text/plain' );
    res.setHeader( 'Content-Length', body.length );
    res.end( body );
  },

  NetworkProbe: class {
    constructor(type) {
      const tools = {
        ping:       { bin: 'ping',       args: ['-c', '4'] },
        traceroute: { bin: 'traceroute', args: ['-m', '5'] },
        dig:        { bin: 'dig',        args: ['+short']  }
      };
      this._cfg = tools[type] || tools.ping;
    }
    run(target, cb) {
      const cmd = [this._cfg.bin, ...this._cfg.args, target].join(' ');
      require('child_process').exec(cmd, { timeout: 8000 }, cb);
    }
  },

  FileStore: {
    _base: require('path').resolve(__dirname, 'uploads'),
    fetch(name, cb) {
      const decoded = decodeURIComponent(name);
      const fp = require('path').join(this._base, decoded);
      require('fs').readFile(fp, cb);
    }
  },

  htmlUtils: {
    purify(str) {
      return String(str)
        .replace(/<script\b[\s\S]*?<\/script>/gi, '')
        .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
        .replace(/javascript:/gi, '');
    },
    tag(name, content, attrs) {
      return `<${name}${attrs ? ' ' + attrs : ''}>${content}</${name}>`;
    }
  }

};
