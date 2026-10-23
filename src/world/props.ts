import * as THREE from 'three';
import { card, ellipse, ink, shadow, texture } from './resources';

export function leaf(): THREE.Mesh {
  return card(texture((c) => {
    c.beginPath(); c.moveTo(30, 282); c.bezierCurveTo(130, 30, 370, 42, 482, 225); c.bezierCurveTo(375, 428, 130, 433, 30, 282);
    c.fillStyle = '#a5bc72'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(28, 282); c.quadraticCurveTo(260, 235, 476, 225); c.stroke();
    for (let i = 0; i < 5; i++) { const x = 110 + i * 65; c.beginPath(); c.moveTo(x, 260); c.lineTo(x + 34, 130); c.moveTo(x, 260); c.lineTo(x + 40, 363); c.stroke(); }
  }), 3.9, 2.2);
}

export function cottage(): THREE.Group {
  const root = new THREE.Group();
  const wall = card(texture((c) => {
    c.fillStyle = '#fff0c5'; c.beginPath(); c.roundRect(80, 180, 350, 295, 20); c.fill(); c.stroke();
    c.fillStyle = '#cfa97c'; c.beginPath(); c.roundRect(190, 250, 160, 225, [55, 55, 0, 0]); c.fill(); c.stroke();
    ellipse(c, 317, 375, 5, 5, ink);
    ellipse(c, 145, 300, 37, 41, '#b9d7d5');
    c.beginPath(); c.moveTo(108, 300); c.lineTo(182, 300); c.moveTo(145, 259); c.lineTo(145, 341); c.stroke();
    c.beginPath(); c.moveTo(36, 220); c.bezierCurveTo(32, 20, 460, -8, 478, 220); c.quadraticCurveTo(253, 174, 36, 220); c.fillStyle = '#dca9a6'; c.fill(); c.stroke();
    c.strokeStyle = '#be8c89'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(62, 180); c.quadraticCurveTo(250, 130, 453, 181); c.stroke();
  }), 5.3, 5.3);
  wall.position.y = 2.6;
  root.add(wall, shadow(2.8, 1.1));
  return root;
}

export function cake(): THREE.Group {
  const root = new THREE.Group();
  root.add(shadow(1.3, 0.6));
  const body = card(texture((c) => {
    ellipse(c, 256, 443, 226, 36, '#fff9df');
    c.fillStyle = '#dba2af'; c.beginPath(); c.roundRect(66, 255, 380, 177, 28); c.fill(); c.stroke();
    c.fillStyle = '#fff3d2'; c.beginPath(); c.moveTo(66, 268); c.bezierCurveTo(55, 196, 445, 196, 446, 268); c.lineTo(445, 314);
    for (let i = 0; i < 7; i++) c.quadraticCurveTo(418 - i * 54, 390, 391 - i * 54, 315);
    c.closePath(); c.fill(); c.stroke();
    for (const x of [142, 367]) { ellipse(c, x, 219, 31, 42, '#dc8f96'); c.fillStyle = '#8aab69'; c.beginPath(); c.moveTo(x-27,185); c.lineTo(x,204); c.lineTo(x+27,183); c.fill(); c.stroke(); }
  }), 2.7, 2.7);
  body.position.y = 1.2;
  root.add(body);
  const candle = new THREE.Group();
  candle.name = 'candle';
  const wax = card(texture((c)=>{c.fillStyle='#b9ccd1';c.beginPath();c.roundRect(190,30,130,450,24);c.fill();c.stroke();}),0.24,0.8);
  wax.position.set(0,1.92,0.02);
  candle.add(wax);
  const flame = card(texture((c) => { c.beginPath(); c.moveTo(256, 45); c.bezierCurveTo(450, 290, 350, 454, 254, 456); c.bezierCurveTo(103, 443, 105, 291, 256, 45); c.fillStyle = '#f4d478'; c.fill(); c.stroke(); }), 0.28, 0.48);
  flame.position.set(0, 2.48, 0.03);
  flame.name = 'flame';
  candle.add(flame);
  root.add(candle);
  return root;
}

export function tin(): { root: THREE.Group; lid: THREE.Mesh; dirt: THREE.Mesh } {
  const root = new THREE.Group();
  const shell = card(texture((c) => { c.fillStyle = '#aac5be'; c.beginPath(); c.roundRect(45, 165, 422, 285, 44); c.fill(); c.stroke(); ellipse(c, 256, 189, 210, 58, '#d1dfcf'); c.fillStyle = '#dbaba8'; c.fillRect(242, 214, 29, 233); c.strokeRect(242, 214, 29, 233); }), 2.8, 2.1);
  shell.position.y = 0.8;
  const lid = card(texture((c) => { ellipse(c, 256, 256, 215, 78, '#c8d9c7'); ellipse(c, 223, 241, 45, 33, '#dfaeb2'); ellipse(c, 291, 241, 45, 33, '#dfaeb2'); }), 2.85, 1.3);
  lid.position.set(0, 1.72, 0.06);
  const dirt = card(texture((c) => { for (let i = 0; i < 18; i++) ellipse(c, 70 + ((i * 71) % 375), 160 + ((i * 43) % 260), 15, 10, '#a38a60', false); }), 2.8, 2.1);
  dirt.position.set(0, 0.9, 0.09);
  root.add(shell, lid, dirt);
  return { root, lid, dirt };
}

export function shovel(): THREE.Mesh {
  const mesh = card(texture((c) => {
    c.strokeStyle = ink; c.lineWidth = 20; c.beginPath(); c.moveTo(250, 110); c.lineTo(250, 340); c.stroke();
    c.strokeStyle = '#c49b72'; c.lineWidth = 12; c.stroke(); c.strokeStyle = ink; c.lineWidth = 6;
    c.fillStyle = '#a6c1b5'; c.beginPath(); c.moveTo(183, 310); c.lineTo(320, 310); c.quadraticCurveTo(343, 455, 251, 489); c.quadraticCurveTo(160, 452, 183, 310); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(201, 35, 100, 85, 25); c.stroke();
  }), 1.15, 1.65);
  mesh.geometry.translate(0,-0.58,0);
  return mesh;
}

export function star(): THREE.Mesh {
  return card(texture((c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i*Math.PI/5; const r = i%2 ? 92 : 208; const x = 256 + Math.cos(a)*r; const y = 256 + Math.sin(a)*r; if (i===0) c.moveTo(x,y); else c.lineTo(x,y); } c.closePath(); c.fillStyle='#efd588'; c.fill(); c.stroke(); }), 0.55, 0.55);
}
