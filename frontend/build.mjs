import {build} from 'esbuild'
import {parse,compileScript} from 'vue/compiler-sfc'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const root=fileURLToPath(new URL('..',import.meta.url))
await build({
  absWorkingDir:root,entryPoints:['frontend/main.js'],bundle:true,minify:true,
  outfile:join(existsSync(join(root,'manage.py'))?'static':'public/static','blog.js'),
  target:'es2020',legalComments:'inline',
  define:{'process.env.NODE_ENV':'"production"',__VUE_OPTIONS_API__:'false',
    __VUE_PROD_DEVTOOLS__:'false',__VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false'},
  plugins:[{name:'vue-sfc',setup(builder){
    builder.onLoad({filter:/\.vue$/},({path})=>{
      const {descriptor,errors}=parse(readFileSync(path,'utf8'),{filename:path})
      if(errors.length)throw errors[0]
      return {contents:compileScript(descriptor,{id:descriptor.filename,inlineTemplate:true}).content,loader:'js'}
    })
  }}]
})
