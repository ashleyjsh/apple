import {generate} from './engine.mjs';
self.onmessage=({data})=>{try{self.postMessage({result:generate(data,{timeMs:12000})})}catch(error){self.postMessage({error:error.message})}};
