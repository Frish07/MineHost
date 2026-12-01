import {type Page} from './navigation';
const cells:Record<Page,number>={overview:0,server:1,console:2,monitoring:3,settings:4,software:5,mods:6,plugins:6,modpacks:7,worlds:8,players:9,files:10,properties:4,backups:11,network:12,playit:13,delete:14};
export function MenuArtwork({page,className=''}:{page:Page;className?:string}){
 const index=cells[page];
 return <span aria-hidden="true" className={`menu-artwork ${className}`} style={{backgroundPosition:`${index%4*100/3}% ${Math.floor(index/4)*100/3}%`}}/>;
}
